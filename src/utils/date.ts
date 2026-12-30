const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'] as const;

/** Dia da semana no mesmo formato usado na grade escolar (ex.: "Quinta"). */
export const getWeekday = (date = new Date()): string => WEEKDAYS[date.getDay()];

export const formatLongDate = (date = new Date()): string => {
  const text = date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return text.charAt(0).toUpperCase() + text.slice(1);
};
