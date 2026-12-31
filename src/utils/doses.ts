import { Medication } from '../types';
import { parseDate } from './date';

const HOUR = 3_600_000;

/**
 * Horários das doses entre `from` e `to`. Conta a partir da primeira dose, no dia em que o
 * tratamento começou, e para no último dia. Remédio só quando necessário não tem horário fixo.
 */
export const doseTimes = (med: Medication, from: Date, to: Date): Date[] => {
  const time = med.nextDoseTime.match(/^(\d{1,2}):(\d{2})/);
  if (!med.isActive || !time || !(med.intervalHours > 0)) return [];

  const start = parseDate(med.startDate, from) ?? from;
  const first = new Date(
    start.getFullYear(), start.getMonth(), start.getDate(), Number(time[1]), Number(time[2])
  );
  // Sem data de término reconhecida, é de uso contínuo
  const end = parseDate(med.endDate, from);
  const last = end ? new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59) : to;
  const limit = Math.min(to.getTime(), last.getTime());

  const step = med.intervalHours * HOUR;
  const skipped = Math.max(0, Math.ceil((from.getTime() - first.getTime()) / step));
  const doses: Date[] = [];
  for (let at = first.getTime() + skipped * step; at <= limit; at += step) doses.push(new Date(at));
  return doses;
};

/** Texto da próxima dose: "16:00", "amanhã 08:00", "05/10 08:00" ou o que a família escreveu. */
export const nextDoseLabel = (med: Medication, now = new Date()): string => {
  if (!/^\d{1,2}:\d{2}/.test(med.nextDoseTime)) return med.nextDoseTime;
  const [next] = doseTimes(med, now, new Date(now.getTime() + 60 * 24 * HOUR));
  if (!next) return 'Encerrado';
  const time = next.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const day = new Date(next.getFullYear(), next.getMonth(), next.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((day.getTime() - today.getTime()) / (24 * HOUR));
  if (days === 0) return time;
  if (days === 1) return `amanhã ${time}`;
  return `${next.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} ${time}`;
};
