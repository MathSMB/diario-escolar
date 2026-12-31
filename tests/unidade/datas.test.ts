import { describe, expect, it } from 'vitest';
import { INITIAL_MEDICATIONS } from '../../src/services/mockData';
import { ageText, formatLongDate, getWeekday, isoToBr, monthsSince, parseDate, todayIso } from '../../src/utils/date';
import { doseTimes, nextDoseLabel } from '../../src/utils/doses';

const NOW = new Date(2026, 8, 16, 10, 0);
const day = (date: Date | null) => date && todayIso(date);

describe('ler datas', () => {
  it.each([
    ['05/10/2026', '2026-10-05'],
    ['5/1', '2026-01-05'],
    ['2026-10-05', '2026-10-05'],
    [' 05 de Outubro ', '2026-10-05'],
    ['1 de março de 2027', '2027-03-01'],
  ])('%s', (text, expected) => expect(day(parseDate(text, NOW))).toBe(expected));

  it.each(['31/02/2026', '00/01/2026', '10 de Foo', '12/13/2026', 'amanhã', '', 'x05/10/2026', '05/10/2026x'])(
    'recusa "%s"',
    (text) => expect(parseDate(text, NOW)).toBeNull()
  );
});

describe('escrever datas', () => {
  it('data do campo não muda de dia por causa do fuso', () => {
    expect(isoToBr('2026-09-17')).toBe('17/09/2026');
    expect(todayIso(new Date(2026, 11, 31, 23, 30))).toBe('2026-12-31');
    expect(todayIso(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('dia da semana e data por extenso', () => {
    expect(getWeekday(NOW)).toBe('Quarta');
    expect(formatLongDate(NOW)).toBe('Quarta-feira, 16 de setembro');
  });
});

describe('idade', () => {
  it('conta só mês completo', () => {
    expect(monthsSince('2026-08-16', NOW)).toBe(1);
    expect(monthsSince('2026-08-17', NOW)).toBe(0);
    expect(monthsSince('2027-01-01', NOW)).toBe(0);
    expect(monthsSince('?', NOW)).toBe(0);
  });

  it.each([
    ['2026-08-10', '1 mês'],
    ['2025-09-10', '12 meses'],
    ['2024-10-01', '23 meses'],
    ['2024-09-16', '2 anos'],
    ['2019-09-17', '6 anos'],
    ['', ''],
  ])('nascido em "%s": %s', (birth, text) => expect(ageText(birth, NOW)).toBe(text));
});

describe('doses', () => {
  const med = { ...INITIAL_MEDICATIONS[0], startDate: '16/09/2026', endDate: 'Uso contínuo', nextDoseTime: '07:00', intervalHours: 5 };
  const hours = (list: Date[]) => list.map((d) => `${d.getDate()} ${String(d.getHours()).padStart(2, '0')}h`);

  it('intervalo que não divide o dia continua de onde parou', () => {
    expect(hours(doseTimes(med, NOW, new Date(2026, 8, 17, 9)))).toEqual(['16 12h', '16 17h', '16 22h', '17 03h', '17 08h']);
  });

  it('dose exatamente agora conta', () => {
    expect(hours(doseTimes({ ...med, nextDoseTime: '10:00' }, NOW, NOW))).toEqual(['16 10h']);
  });

  it('não há dose antes do início nem depois do fim', () => {
    const oneDay = { ...med, startDate: '18/09/2026', endDate: '18/09/2026', intervalHours: 12 };
    expect(hours(doseTimes(oneDay, NOW, new Date(2026, 9, 1)))).toEqual(['18 07h', '18 19h']);
  });

  it.each([{ isActive: false }, { intervalHours: 0 }, { nextDoseTime: 'Conforme necessidade' }])(
    'sem horário: %o',
    (changes) => expect(doseTimes({ ...med, ...changes }, NOW, new Date(2026, 9, 1))).toEqual([])
  );

  it('texto da próxima dose', () => {
    const amoxicillin = INITIAL_MEDICATIONS[0];
    expect(nextDoseLabel(amoxicillin, NOW)).toBe('16:00');
    expect(nextDoseLabel(amoxicillin, new Date(2026, 8, 16, 17))).toBe('amanhã 00:00');
    expect(nextDoseLabel({ ...amoxicillin, startDate: '20/09/2026' }, NOW)).toBe('20/09 16:00');
    expect(nextDoseLabel(amoxicillin, new Date(2026, 8, 25))).toBe('Encerrado');
    expect(nextDoseLabel(INITIAL_MEDICATIONS[2], NOW)).toBe('Conforme necessidade');
  });
});
