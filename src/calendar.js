import { randomUUID } from 'node:crypto';

const escapeText = (value) => String(value)
  .replace(/\\/g, '\\\\')
  .replace(/\r\n|\r|\n/g, '\\n')
  .replace(/,/g, '\\,')
  .replace(/;/g, '\\;');

const formatParameter = (value) => {
  const parameter = String(value)
    .replace(/[\r\n]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"');

  return /[":;,]/.test(parameter) ? `"${parameter}"` : parameter;
};

const formatCalendarTime = (date) => date.toISOString()
  .replace(/[-:]/g, '')
  .replace(/\.\d{3}/, '');

export const buildCalendarEvent = ({
  booking,
  consultant,
  start,
  end,
  organizer,
  uid = randomUUID(),
  now = new Date(),
}) => [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'PRODID:-//Hexlet//Booking//RU',
  'BEGIN:VEVENT',
  `UID:${uid}`,
  `DTSTAMP:${formatCalendarTime(now)}`,
  `DTSTART:${formatCalendarTime(start)}`,
  `DTEND:${formatCalendarTime(end)}`,
  `SUMMARY:${escapeText(`Консультация: ${booking.name}`)}`,
  `DESCRIPTION:${escapeText(`Тема: ${booking.topic}. Консультант: ${consultant.name}. Почта клиента: ${booking.email}`)}`,
  `ORGANIZER:mailto:${escapeText(organizer)}`,
  `ATTENDEE;CN=${formatParameter(consultant.name)}:mailto:${consultant.email}`,
  `ATTENDEE;CN=${formatParameter(booking.name)}:mailto:${booking.email}`,
  'END:VEVENT',
  'END:VCALENDAR',
].join('\r\n') + '\r\n';

export const sendCalendarEvent = async ({
  booking,
  consultant,
  start,
  end,
  calendarUrl,
  calendarUser,
  calendarPassword,
}) => {
  if (!calendarUrl || !calendarUser || !calendarPassword) {
    throw new Error('CalDAV configuration is incomplete');
  }

  const uid = randomUUID();
  const baseUrl = calendarUrl.endsWith('/') ? calendarUrl : `${calendarUrl}/`;
  const url = new URL(`${uid}.ics`, baseUrl);
  const body = buildCalendarEvent({
    booking,
    consultant,
    start,
    end,
    organizer: calendarUser,
    uid,
  });
  const authorization = Buffer.from(`${calendarUser}:${calendarPassword}`).toString('base64');
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Basic ${authorization}`,
      'Content-Type': 'text/calendar; charset=utf-8',
      'If-None-Match': '*',
    },
    body,
  });

  if (!response.ok) {
    throw new Error(`CalDAV server returned HTTP ${response.status}`);
  }
};
