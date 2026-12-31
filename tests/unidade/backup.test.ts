import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { FullFamilyData } from '../../src/services/exportService';

// O celular é a borda: guarda o que o aplicativo pediu para ele fazer
const phone = vi.hoisted(() => ({
  native: true,
  files: [] as string[],
  written: [] as { path: string; directory: string; data: string }[],
  shared: [] as { title?: string; files?: string[]; text?: string }[],
  notices: [] as { id: number; title: string; isExactNotification?: boolean; schedule?: { at: Date } }[],
  permission: 'granted',
  exact: 'denied',
  shareError: null as Error | null,
}));
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => phone.native } }));
vi.mock('@capacitor/filesystem', () => ({
  Directory: { Cache: 'CACHE', Documents: 'DOCUMENTS' },
  Encoding: { UTF8: 'utf8' },
  Filesystem: {
    writeFile: async (o: { path: string; directory: string; data: string }) => {
      phone.written.push(o);
      phone.files.push(o.path.split('/').pop() as string);
      return { uri: `file:///${o.path}` };
    },
    readdir: async () => ({ files: phone.files.map((name) => ({ name })) }),
    deleteFile: async ({ path }: { path: string }) => {
      phone.files = phone.files.filter((name) => name !== path.split('/').pop());
    },
  },
}));
vi.mock('@capacitor/share', () => ({
  Share: {
    canShare: async () => ({ value: phone.native }),
    share: async (o: { title?: string }) => {
      if (phone.shareError) throw phone.shareError;
      phone.shared.push(o);
    },
  },
}));
vi.mock('@capacitor/local-notifications', () => ({
  LocalNotifications: {
    checkPermissions: async () => ({ display: phone.permission }),
    requestPermissions: async () => ({ display: phone.permission }),
    checkExactNotificationSetting: async () => ({ exact_alarm: phone.exact }),
    changeExactNotificationSetting: async () => ({ exact_alarm: (phone.exact = 'granted') }),
    getPending: async () => ({ notifications: phone.notices }),
    cancel: async ({ notifications }: { notifications: { id: number }[] }) => {
      phone.notices = phone.notices.filter((n) => !notifications.some((c) => c.id === n.id));
    },
    schedule: async ({ notifications }: { notifications: typeof phone.notices }) => {
      phone.notices.push(...notifications);
    },
  },
}));

const load = async () => ({
  ...(await import('../../src/services/backup')),
  ...(await import('../../src/services/notifications')),
  ...(await import('../../src/utils/saveFile')),
});

const empty = {
  children: [], schedules: [], assessments: [], meetings: [], circulars: [], activities: [], socialEvents: [],
  medications: [], prescriptions: [], medicationLogs: [], vaccines: [], appointments: [], growthRecords: [],
  notes: [], tasks: [], memories: [], milestones: [], artworks: [], documents: [],
};
const family = { ...empty, children: [{ id: 'a', name: 'Ana' }] } as unknown as FullFamilyData;

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers({ now: new Date(2026, 11, 31, 9), toFake: ['Date'] });
  Object.assign(phone, { native: true, files: [], written: [], shared: [], notices: [], permission: 'granted', exact: 'denied', shareError: null });
  return () => vi.useRealTimers();
});

describe('backup semanal (BKP-01, BKP-02)', () => {
  it('guarda em Documentos, avisa e não repete na mesma semana', async () => {
    const { runWeeklyBackup, getLastBackup } = await load();
    expect(getLastBackup()).toBeNull();
    await runWeeklyBackup(family);
    expect(phone.written.map((w) => [w.directory, w.path])).toEqual([['DOCUMENTS', 'Refugio Familiar/backup-2026-12-31.json']]);
    expect(JSON.parse(phone.written[0].data).data.children[0].name).toBe('Ana');
    expect(phone.notices.map((n) => n.title)).toEqual(['Backup da semana feito']);
    expect(getLastBackup()?.getDate()).toBe(31);

    vi.setSystemTime(new Date(2027, 0, 7, 8, 59));
    await runWeeklyBackup(family);
    expect(phone.written).toHaveLength(1);
    vi.setSystemTime(new Date(2027, 0, 7, 9, 0));
    await runWeeklyBackup(family);
    expect(phone.written).toHaveLength(2);
  });

  it('mantém as 4 cópias mais recentes e não mexe em outros arquivos', async () => {
    phone.files = ['backup-2026-12-03.json', 'foto.jpg', 'backup-2026-12-24.json', 'backup-2026-12-10.json', 'backup-2026-12-17.json'];
    await (await load()).runWeeklyBackup(family);
    expect([...phone.files].sort()).toEqual([
      'backup-2026-12-10.json', 'backup-2026-12-17.json', 'backup-2026-12-24.json', 'backup-2026-12-31.json', 'foto.jpg',
    ]);
  });

  it('não roda no navegador nem com a família vazia', async () => {
    const { runWeeklyBackup } = await load();
    await runWeeklyBackup(empty as unknown as FullFamilyData);
    phone.native = false;
    await runWeeklyBackup(family);
    expect(phone.written).toEqual([]);
  });

  it('sem permissão de aviso, faz a cópia em silêncio', async () => {
    phone.permission = 'denied';
    await (await load()).runWeeklyBackup(family);
    expect(phone.written).toHaveLength(1);
    expect(phone.notices).toEqual([]);
  });
});

describe('restaurar', () => {
  it('o que foi salvo volta igual, e o que não está no backup some', async () => {
    const { toBackupText, readBackup, restoreBackup } = await load();
    localStorage.setItem('f_tasks', '[{"id":"velha"}]');
    restoreBackup(readBackup(toBackupText({ ...family, medications: [{ id: 'm' }] } as unknown as FullFamilyData)), 'f_');
    expect(JSON.parse(localStorage.getItem('f_children') as string)).toEqual([{ id: 'a', name: 'Ana' }]);
    expect(localStorage.getItem('f_medications')).toBe('[{"id":"m"}]');
    expect(localStorage.getItem('f_tasks')).toBe('[]');
  });

  it.each(['{}', 'null', '{"app":"Outro","data":{"children":[]}}', '{"app":"Refúgio Familiar","data":{}}', 'não é json'])(
    'recusa %s',
    async (text) => {
      const { readBackup } = await load();
      expect(() => readBackup(text)).toThrow();
    }
  );

  it('se faltar espaço no meio, tudo volta como estava', async () => {
    const { restoreBackup } = await load();
    localStorage.setItem('f_children', '[{"id":"antigo"}]');
    const original = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key: string, value: string) {
      if (key === 'f_tasks') throw new DOMException('cheio', 'QuotaExceededError');
      original.call(this, key, value);
    });
    expect(() => restoreBackup(family, 'f_')).toThrow('cheio');
    expect(localStorage.getItem('f_children')).toBe('[{"id":"antigo"}]');
    expect(localStorage.getItem('f_schedules')).toBeNull();
  });
});

describe('avisos no celular', () => {
  const notice = (title: string) => ({ kind: 'custom' as const, at: new Date(2027, 0, 1, 9), title, body: 'x' });

  it('troca a lista antiga pela nova, sem apagar o aviso de backup', async () => {
    const { syncNotices } = await load();
    phone.notices = [{ id: 1, title: 'velho' }, { id: 999_998, title: 'backup' }, { id: 999_999, title: 'teste' }];
    await syncNotices([notice('A'), notice('B')]);
    expect(phone.notices.map((n) => n.title)).toEqual(['backup', 'teste', 'A', 'B']);
    expect(new Set(phone.notices.map((n) => n.id)).size).toBe(4);
    await syncNotices([]);
    expect(phone.notices.map((n) => n.title)).toEqual(['backup', 'teste']);
  });

  it('só pede horário exato quando o Android já permitiu', async () => {
    const { syncNotices, canBeExact, requestExact } = await load();
    await syncNotices([notice('A')]);
    expect(phone.notices[0].isExactNotification).toBe(false);
    expect(await canBeExact()).toBe(false);
    expect(await requestExact()).toBe(true);
    await syncNotices([notice('A')]);
    expect(phone.notices[0].isExactNotification).toBe(true);
  });

  it('duas mudanças seguidas não deixam aviso repetido', async () => {
    const { syncNotices } = await load();
    await Promise.all([syncNotices([notice('A'), notice('B')]), syncNotices([notice('C')])]);
    expect(phone.notices.map((n) => n.title)).toEqual(['C']);
  });

  it('traduz a permissão e, no navegador, diz que não há avisos', async () => {
    const { getPermission, requestPermission } = await load();
    expect(await getPermission()).toBe('granted');
    phone.permission = 'prompt-with-rationale';
    expect(await requestPermission()).toBe('prompt');
    phone.permission = 'denied';
    expect(await getPermission()).toBe('denied');
    phone.native = false;
    vi.resetModules();
    const web = await load();
    expect(await web.getPermission()).toBe('unavailable');
    expect(await web.requestExact()).toBe(false);
    await web.syncNotices([notice('A')]);
    expect(phone.notices).toEqual([]);
  });

  it('aviso de teste chega em 5 segundos', async () => {
    await (await load()).sendTestNotice();
    expect(phone.notices[0].title).toBe('Aviso de teste');
    expect(phone.notices[0].schedule?.at).toEqual(new Date(2026, 11, 31, 9, 0, 5));
  });
});

describe('entregar arquivo', () => {
  it('no celular abre o menu de compartilhar com o arquivo inteiro', async () => {
    await (await load()).saveFile(new Blob(['olá']), 'dados.json');
    expect(phone.written[0]).toMatchObject({ path: 'dados.json', directory: 'CACHE' });
    expect(Buffer.from(phone.written[0].data, 'base64').toString()).toBe('olá');
    expect(phone.shared).toEqual([{ title: 'dados.json', files: ['file:///dados.json'] }]);
  });

  it('desistir de compartilhar não é erro; falhar é', async () => {
    const { saveFile, shareText } = await load();
    phone.shareError = new Error('Share canceled');
    await expect(saveFile(new Blob(['x']), 'a')).resolves.toBeUndefined();
    expect(await shareText('t', 'x')).toBe(false);
    phone.shareError = new Error('sem memória');
    await expect(saveFile(new Blob(['x']), 'a')).rejects.toThrow('sem memória');
    await expect(shareText('t', 'x')).rejects.toThrow('sem memória');
  });

  it('no computador, copia o texto', async () => {
    phone.native = false;
    let copied = '';
    vi.stubGlobal('navigator', { clipboard: { writeText: async (text: string) => void (copied = text) } });
    expect(await (await load()).shareText('t', 'ficha')).toBe(true);
    expect(copied).toBe('ficha');
    vi.unstubAllGlobals();
  });
});
