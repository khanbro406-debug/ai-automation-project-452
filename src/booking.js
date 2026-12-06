import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { sendCalendarEvent } from './calendar.js';
import { getConsultationEnd, validateConsultationTime } from './consultation-time.js';
import { selectConsultant } from './consultants.js';

const consultants = JSON.parse(
  readFileSync(join(import.meta.dirname, '..', 'consultants.json'), 'utf8'),
);

const jsonResponse = (statusCode, body, allowedOrigin) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': allowedOrigin,
  },
  body: JSON.stringify(body),
});

const optionsResponse = (allowedOrigin) => ({
  statusCode: 204,
  headers: {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  },
  body: '',
});

const isValidTime = (time) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|([+-])(\d{2}):(\d{2}))$/.exec(time);

  if (!match || Number.isNaN(Date.parse(time))) {
    return false;
  }

  const [, year, month, day, hours, minutes, seconds, , , offsetHours, offsetMinutes] = match;
  const date = new Date(0);
  date.setUTCFullYear(Number(year), Number(month) - 1, Number(day));

  if (
    date.getUTCFullYear() !== Number(year)
    || date.getUTCMonth() !== Number(month) - 1
    || date.getUTCDate() !== Number(day)
    || Number(hours) > 23
    || Number(minutes) > 59
    || Number(seconds) > 59
  ) {
    return false;
  }

  if (offsetHours !== undefined) {
    const hourOffset = Number(offsetHours);
    const minuteOffset = Number(offsetMinutes);

    return hourOffset <= 14
      && minuteOffset <= 59
      && (hourOffset < 14 || minuteOffset === 0);
  }

  return true;
};

const validateBooking = (booking) => {
  const errors = [];

  if (typeof booking.name !== 'string' || booking.name.trim() === '') {
    errors.push('name: укажите имя');
  }

  if (
    typeof booking.email !== 'string'
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(booking.email.trim())
  ) {
    errors.push('email: укажите корректный адрес почты');
  }

  if (typeof booking.topic !== 'string' || booking.topic.trim() === '') {
    errors.push('topic: укажите тему');
  }

  if (typeof booking.time !== 'string' || !isValidTime(booking.time)) {
    errors.push('time: укажите время в формате 2026-11-05T12:00:00+03:00');
  }

  return errors;
};

const parseBody = (event) => {
  if (event.body === undefined || event.body === '') {
    return {};
  }

  if (typeof event.body !== 'string') {
    throw new TypeError('Тело запроса должно быть строкой');
  }

  const body = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString('utf8')
    : event.body;

  return JSON.parse(body);
};

export const processBookingRequest = async (event) => {
  const allowedOrigin = process.env.ALLOWED_ORIGIN;

  if (event.httpMethod === 'OPTIONS') {
    return optionsResponse(allowedOrigin);
  }

  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { errors: ['method: поддерживается только POST'] }, allowedOrigin);
  }

  let booking;

  try {
    booking = parseBody(event);
  } catch {
    return jsonResponse(400, { errors: ['body: укажите корректный JSON'] }, allowedOrigin);
  }

  if (booking === null || typeof booking !== 'object' || Array.isArray(booking)) {
    booking = {};
  }

  const errors = validateBooking(booking);

  if (errors.length > 0) {
    return jsonResponse(400, { errors }, allowedOrigin);
  }

  const start = new Date(booking.time);
  const timeError = validateConsultationTime(start, new Date());

  if (timeError !== null) {
    return jsonResponse(422, { errors: [`time: ${timeError}`] }, allowedOrigin);
  }

  const consultant = selectConsultant(consultants, booking.topic);

  if (consultant === null) {
    return jsonResponse(422, { errors: ['topic: нет консультанта по этой теме'] }, allowedOrigin);
  }

  const calendarUrl = process.env.CALDAV_URL;
  const calendarUser = process.env.CALDAV_USER;
  const calendarPassword = process.env.CALDAV_PASSWORD;
  const end = getConsultationEnd(start);

  try {
    await sendCalendarEvent({
      booking,
      consultant,
      start,
      end,
      calendarUrl,
      calendarUser,
      calendarPassword,
    });
  } catch (error) {
    console.error('Failed to create calendar event:', error);
    return jsonResponse(502, { errors: ['Не удалось создать событие в календаре'] }, allowedOrigin);
  }

  return jsonResponse(201, {
    consultant: consultant.name,
    start: start.toISOString(),
    end: end.toISOString(),
  }, allowedOrigin);
};
