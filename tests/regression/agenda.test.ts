import { describe, expect, it } from 'vitest';
import { createGoogleCalendarUrl } from '../../src/utils/calendar';

const dates = (startDate: string, time: string) =>
  new URL(createGoogleCalendarUrl({ title: 'Dose & cia', details: 'x', startDate, time })).searchParams.get('dates');

describe('link do Google Agenda', () => {
  it('dose no fim da noite termina no dia seguinte, e não antes de começar', () => {
    expect(dates('31/12/2026', '23:30')).toBe('20261231T233000/20270101T003000');
    expect(dates('5/1/2026', '8:05')).toBe('20260105T080500/20260105T090500');
  });

  it('sem horário marca às 8h, e o título com & chega inteiro', () => {
    const url = new URL(createGoogleCalendarUrl({ title: 'Dose & cia', details: 'x', startDate: '05/01/2026' }));
    expect(url.searchParams.get('dates')).toBe('20260105T080000/20260105T083000');
    expect(url.searchParams.get('text')).toBe('Dose & cia');
    expect(url.hostname).toBe('calendar.google.com');
  });
});
