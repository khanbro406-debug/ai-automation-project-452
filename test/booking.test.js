import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/calendar.js', () => ({
  sendCalendarEvent: vi.fn().mockResolvedValue(undefined),
}));

import { handler } from '../index.js';
import { sendCalendarEvent } from '../src/calendar.js';

const booking = {
  name: 'Maria Ivanova',
  email: 'maria@example.com',
  topic: 'frontend',
  time: '2026-11-05T12:15:00+03:00',
};

const post = (body, isBase64Encoded = false) => handler({
  httpMethod: 'POST',
  body,
  isBase64Encoded,
});

describe('booking request parsing', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-04T06:00:00Z'));
    process.env.ALLOWED_ORIGIN = 'https://hexlet-components.github.io';
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('отклоняет методы, отличные от POST', async () => {
    const response = await handler({ httpMethod: 'GET' });

    expect(response.statusCode).toBe(405);
    expect(response.headers['Access-Control-Allow-Origin']).toBe(process.env.ALLOWED_ORIGIN);
    expect(sendCalendarEvent).not.toHaveBeenCalled();

    process.env.ALLOWED_ORIGIN = 'https://another-origin.example';
    const nextResponse = await handler({ httpMethod: 'GET' });

    expect(nextResponse.headers['Access-Control-Allow-Origin']).toBe('https://another-origin.example');
  });

  it('отвечает на preflight-запрос и разрешает origin сайта', async () => {
    const response = await handler({ httpMethod: 'OPTIONS' });

    expect(response.statusCode).toBe(204);
    expect(response.body).toBe('');
    expect(response.headers).toEqual({
      'Access-Control-Allow-Origin': 'https://hexlet-components.github.io',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    expect(sendCalendarEvent).not.toHaveBeenCalled();
  });

  it('возвращает ошибки обязательных полей для запроса без тела', async () => {
    const response = await handler({ httpMethod: 'POST' });

    expect(response.statusCode).toBe(400);
    expect(JSON.parse(response.body).errors).toHaveLength(4);
    expect(response.headers['Access-Control-Allow-Origin']).toBe(process.env.ALLOWED_ORIGIN);
    expect(sendCalendarEvent).not.toHaveBeenCalled();
  });

  it('возвращает ошибку для некорректного JSON', async () => {
    const response = await post('{');

    expect(response.statusCode).toBe(400);
    expect(JSON.parse(response.body).errors[0]).toMatch(/body/);
  });

  it('разбирает JSON из base64 и передаёт заявку календарю', async () => {
    const body = Buffer.from(JSON.stringify(booking)).toString('base64');
    const response = await post(body, true);

    expect(response.statusCode).toBe(201);
    expect(response.headers['Access-Control-Allow-Origin']).toBe(process.env.ALLOWED_ORIGIN);
    expect(sendCalendarEvent).toHaveBeenCalledOnce();
    expect(sendCalendarEvent.mock.calls[0][0].booking).toEqual(booking);
  });

  it('указывает неверное поле в ошибках валидации', async () => {
    const response = await post(JSON.stringify({ ...booking, email: 'invalid' }));

    expect(response.statusCode).toBe(400);
    expect(JSON.parse(response.body).errors.join(' ')).toMatch(/email/);
    expect(sendCalendarEvent).not.toHaveBeenCalled();
  });
});
