import { AcademicAssessment, Child, ClassScheduleItem, Medication } from '../types';
import { getWeekday, parseDate } from '../utils/date';
import { doseTimes } from '../utils/doses';

export type ReminderKind = 'study' | 'exam' | 'backpack' | 'medicine' | 'custom';

export interface Reminder {
  id: string;
  kind: ReminderKind;
  enabled: boolean;
  /** Horário no formato HH:MM */
  time: string;
  /** Dias da semana (0 = domingo). Provas e remédios seguem as próprias datas. */
  days: number[];
  /** 'all' ou o id de um filho */
  childId: string;
  /** Só para provas: quantos dias antes avisar */
  daysBefore?: number;
  /** Só para remédios: quantos minutos antes da dose avisar */
  minutesBefore?: number;
  /** Só para avisos criados pela família */
  title?: string;
}

/** Um aviso já com data, hora e texto, pronto para o celular agendar. */
export interface Notice {
  kind: ReminderKind;
  at: Date;
  title: string;
  body: string;
}

interface FamilyData {
  children: Child[];
  schedules: ClassScheduleItem[];
  assessments: AcademicAssessment[];
  medications: Medication[];
}

// Só a atividade da manhã vem ligada. O de remédio também, mas ele depende de um remédio
// cadastrado com lembrete: desligado, a dose passaria sem aviso.
export const DEFAULT_REMINDERS: Reminder[] = [
  { id: 'study', kind: 'study', enabled: true, time: '09:00', days: [1, 2, 3, 4, 5], childId: 'all' },
  { id: 'exam', kind: 'exam', enabled: false, time: '19:00', days: [], childId: 'all', daysBefore: 1 },
  { id: 'backpack', kind: 'backpack', enabled: false, time: '20:00', days: [0, 1, 2, 3, 4], childId: 'all' },
  { id: 'medicine', kind: 'medicine', enabled: true, time: '', days: [], childId: 'all', minutesBefore: 0 },
];

/** Até quando os avisos ficam agendados. Abrir o aplicativo renova esse prazo. */
export const HORIZON_DAYS = 30;
/** O Android limita os alarmes por aplicativo; ficamos bem abaixo. */
const MAX_NOTICES = 400;
/** O aviso de estudo cita provas que caem dentro deste prazo. */
const STUDY_WINDOW_DAYS = 14;

const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

const daysBetween = (from: Date, to: Date) =>
  Math.round((addDays(to, 0).getTime() - addDays(from, 0).getTime()) / 86_400_000);

const atTime = (day: Date, time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes);
};

const shortDate = (date: Date) =>
  date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

const whenText = (days: number) =>
  days === 0 ? 'é hoje' : days === 1 ? 'é amanhã' : `é daqui a ${days} dias`;

export const buildNotices = (reminders: Reminder[], data: FamilyData, now = new Date()): Notice[] => {
  const nameOf = (id: string) => data.children.find((c) => c.id === id)?.name ?? '';
  // Um filho excluído não deve continuar gerando avisos
  const known = new Set(data.children.map((c) => c.id));
  const belongs = (reminder: Reminder, childId: string) =>
    known.has(childId) && (reminder.childId === 'all' || reminder.childId === childId);

  const exams = data.assessments
    .filter((a) => a.status === 'Agendado')
    .map((item) => ({ item, date: parseDate(item.date, now) }))
    .filter((e): e is { item: AcademicAssessment; date: Date } => e.date !== null)
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const notices: Notice[] = [];

  for (const reminder of reminders) {
    if (!reminder.enabled) continue;
    if (reminder.childId !== 'all' && !known.has(reminder.childId)) continue;
    const who = reminder.childId === 'all' ? '' : nameOf(reminder.childId);

    if (reminder.kind === 'exam') {
      const before = reminder.daysBefore ?? 1;
      for (const { item, date } of exams) {
        if (!belongs(reminder, item.childId)) continue;
        notices.push({
          kind: reminder.kind,
          at: atTime(addDays(date, -before), reminder.time),
          title: `${item.type} de ${nameOf(item.childId)} ${whenText(before)}`,
          body: `${item.subject}: ${item.title}`,
        });
      }
      continue;
    }

    if (reminder.kind === 'medicine') {
      const before = (reminder.minutesBefore ?? 0) * 60_000;
      const from = new Date(now.getTime() + before);
      for (const med of data.medications) {
        if (!med.reminderActive || !belongs(reminder, med.childId)) continue;
        for (const dose of doseTimes(med, from, addDays(now, HORIZON_DAYS + 1))) {
          const time = dose.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
          notices.push({
          kind: reminder.kind,
            at: new Date(dose.getTime() - before),
            title: `Remédio de ${nameOf(med.childId)} às ${time}`,
            body: `${med.name}: ${med.dosage}\n${med.instructions}`,
          });
        }
      }
      continue;
    }

    for (let offset = 0; offset <= HORIZON_DAYS; offset++) {
      const day = addDays(now, offset);
      if (!reminder.days.includes(day.getDay())) continue;
      const at = atTime(day, reminder.time);

      if (reminder.kind === 'study') {
        const upcoming = exams.filter(({ item, date }) => {
          const left = daysBetween(day, date);
          return belongs(reminder, item.childId) && left >= 0 && left <= STUDY_WINDOW_DAYS;
        });
        notices.push({
          kind: reminder.kind,
          at,
          title: who ? `Hora da atividade com ${who}` : 'Hora da atividade',
          body: upcoming.length
            ? upcoming
                .slice(0, 3)
                .map(({ item, date }) => `${nameOf(item.childId)}: ${item.title} (${shortDate(date)})`)
                .join('\n')
            : 'Separe um tempo para a atividade de hoje.',
        });
      } else if (reminder.kind === 'backpack') {
        const weekday = getWeekday(addDays(day, 1));
        const lines = data.children
          .filter((child) => belongs(reminder, child.id))
          .map((child) => {
            const items = data.schedules
              .filter((s) => s.childId === child.id && s.dayOfWeek === weekday)
              .flatMap((s) => s.materials.map((m) => m.name));
            return items.length ? `${child.name}: ${[...new Set(items)].join(', ')}` : '';
          })
          .filter(Boolean);
        // Sem material para o dia seguinte, não há o que avisar
        if (lines.length) notices.push({ kind: reminder.kind, at, title: 'Mochila de amanhã', body: lines.join('\n') });
      } else {
        notices.push({ kind: reminder.kind, at, title: reminder.title || 'Lembrete', body: who || 'Refúgio Familiar' });
      }
    }
  }

  const limit = addDays(now, HORIZON_DAYS + 1);
  return notices
    .filter((n) => n.at > now && n.at < limit)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, MAX_NOTICES);
};
