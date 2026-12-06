import { describe, expect, it } from 'vitest';
import { validateConsultationTime } from '../src/consultation-time.js';

const now = new Date('2026-11-04T09:00:00+03:00');

describe('validateConsultationTime', () => {
  it('принимает начало ровно в 10:00 и 18:00 по Москве', () => {
    expect(validateConsultationTime(new Date('2026-11-05T10:00:00+03:00'), now)).toBeNull();
    expect(validateConsultationTime(new Date('2026-11-05T18:00:00+03:00'), now)).toBeNull();
  });

  it('отклоняет время после последнего допустимого начала', () => {
    expect(validateConsultationTime(new Date('2026-11-05T18:30:00+03:00'), now)).not.toBeNull();
  });

  it('отклоняет выходные', () => {
    expect(validateConsultationTime(new Date('2026-11-07T12:00:00+03:00'), now)).not.toBeNull();
  });

  it('отклоняет прошедшее время относительно переданного момента', () => {
    const fixedNow = new Date('2026-11-04T09:00:00+03:00');
    const yesterday = new Date('2026-11-03T12:00:00+03:00');

    expect(validateConsultationTime(yesterday, fixedNow)).not.toBeNull();
  });

  it('рассчитывает расписание по московскому времени независимо от смещения', () => {
    expect(validateConsultationTime(new Date('2026-11-05T07:00:00Z'), now)).toBeNull();
  });
});
