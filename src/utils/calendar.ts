import { parseDate, todayIso } from './date';

const toStamp = (date: Date): string =>
  `${todayIso(date).replaceAll('-', '')}T${date.toTimeString().slice(0, 8).replaceAll(':', '')}`;

/**
 * Generates a Google Calendar event creation URL for medications or medical appointments
 */
export const createGoogleCalendarUrl = ({
  title,
  details,
  location,
  startDate,
  time,
}: {
  title: string;
  details: string;
  location?: string;
  startDate?: string;
  time?: string;
}): string => {
  const base = 'https://calendar.google.com/calendar/render?action=TEMPLATE';

  const start = (startDate && parseDate(startDate)) || new Date();
  const [hours, minutes] = time?.includes(':') ? time.split(':').map(Number) : [8, 0];
  start.setHours(hours, minutes, 0, 0);
  // O Date vira o dia sozinho quando a dose é perto da meia-noite
  const end = new Date(start);
  end.setMinutes(minutes + (time?.includes(':') ? 60 : 30));

  const params = new URLSearchParams({
    text: title,
    details: details,
    location: location || 'Em casa / Rotina Familiar',
    dates: `${toStamp(start)}/${toStamp(end)}`,
  });

  return `${base}&${params.toString()}`;
};
