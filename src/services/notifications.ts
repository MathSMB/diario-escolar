import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Notice } from './reminders';

export type PermissionStatus = 'granted' | 'denied' | 'prompt' | 'unavailable';

const TEST_ID = 999_999;
const BACKUP_ID = 999_998;

/** Os avisos só tocam no aplicativo instalado; no navegador dá apenas para configurar. */
export const canNotify = Capacitor.isNativePlatform();

const toStatus = (display: string): PermissionStatus =>
  display === 'granted' || display === 'denied' ? display : 'prompt';

export const getPermission = async (): Promise<PermissionStatus> =>
  canNotify ? toStatus((await LocalNotifications.checkPermissions()).display) : 'unavailable';

export const requestPermission = async (): Promise<PermissionStatus> =>
  canNotify ? toStatus((await LocalNotifications.requestPermissions()).display) : 'unavailable';

/** O Android 14 em diante nega o horário exato por padrão; sem ele, o aviso pode atrasar um pouco. */
export const canBeExact = async (): Promise<boolean> =>
  canNotify && (await LocalNotifications.checkExactNotificationSetting()).exact_alarm === 'granted';

/** Abre a tela do Android onde se libera o horário exato. */
export const requestExact = async (): Promise<boolean> =>
  canNotify && (await LocalNotifications.changeExactNotificationSetting()).exact_alarm === 'granted';

// Uma sincronização por vez, para que duas mudanças seguidas não se misturem
let queue: Promise<void> = Promise.resolve();

const replaceAll = async (notices: Notice[]) => {
  const { notifications: pending } = await LocalNotifications.getPending();
  const old = pending.filter((n) => n.id < BACKUP_ID);
  if (old.length) await LocalNotifications.cancel({ notifications: old.map(({ id }) => ({ id })) });
  if (!notices.length) return;
  // Pedir horário exato sem ter a permissão abriria as configurações do Android a cada agendamento
  const isExactNotification = await canBeExact();
  await LocalNotifications.schedule({
    notifications: notices.map((notice, index) => ({
      id: index + 1,
      title: notice.title,
      body: notice.body,
      largeBody: notice.body,
      isExactNotification,
      schedule: { at: notice.at, allowWhileIdle: true },
    })),
  });
};

/** Troca tudo o que estava agendado no celular pela lista informada. */
export const syncNotices = (notices: Notice[]): Promise<void> => {
  if (!canNotify) return Promise.resolve();
  const run = queue.then(() => replaceAll(notices));
  queue = run.catch(() => undefined);
  return run;
};

/** Avisa que a cópia da semana foi feita, se a pessoa permitiu notificações. */
export const announceBackup = async () => {
  if ((await getPermission()) !== 'granted') return;
  await LocalNotifications.schedule({
    notifications: [
      {
        id: BACKUP_ID,
        title: 'Backup da semana feito',
        body: 'Guardado em Documentos › Refugio Familiar.',
        isExactNotification: false,
      },
    ],
  });
};

export const sendTestNotice = async () => {
  const isExactNotification = await canBeExact();
  await LocalNotifications.schedule({
    notifications: [
      {
        id: TEST_ID,
        title: 'Aviso de teste',
        body: 'Está funcionando! Seus avisos vão chegar assim.',
        isExactNotification,
        schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true },
      },
    ],
  });
};
