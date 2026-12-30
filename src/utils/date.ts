const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'] as const;

/** Dia da semana no mesmo formato usado na grade escolar (ex.: "Quinta"). */
export const getWeekday = (date = new Date()): string => WEEKDAYS[date.getDay()];

export const formatLongDate = (date = new Date()): string => {
  const text = date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return text.charAt(0).toUpperCase() + text.slice(1);
};

const MONTHS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

/**
 * Lê as datas gravadas no aplicativo: "05/10/2026", "2026-10-05", "05 de Outubro" ou
 * "05 de Outubro de 2026". Sem ano, usa o ano de `now`. Devolve null se não entender.
 */
export const parseDate = (text: string, now = new Date()): Date | null => {
  const value = text.trim().toLowerCase();
  let year = now.getFullYear();
  let month: number;
  let day: number;

  const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const numeric = value.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/);
  const written = value.match(/^(\d{1,2}) de ([a-zç]+)(?: de (\d{4}))?$/);

  if (iso) {
    [year, month, day] = [Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])];
  } else if (numeric) {
    [day, month] = [Number(numeric[1]), Number(numeric[2]) - 1];
    if (numeric[3]) year = Number(numeric[3]);
  } else if (written) {
    [day, month] = [Number(written[1]), MONTHS.indexOf(written[2])];
    if (written[3]) year = Number(written[3]);
  } else {
    return null;
  }

  const date = new Date(year, month, day);
  // Recusa datas que não existem, como 31/02
  return month >= 0 && date.getMonth() === month && date.getDate() === day ? date : null;
};
