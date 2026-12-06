import { describe, expect, it } from 'vitest';
import { selectConsultant } from '../src/consultants.js';

const consultants = [
  { name: 'Anna', topics: ['frontend', 'career'] },
  { name: 'Olga', topics: ['backend'] },
  { name: 'Maria', topics: ['frontend'] },
];

describe('selectConsultant', () => {
  it('выбирает только среди консультантов с нужной темой', () => {
    expect(selectConsultant(consultants, 'frontend', () => 0)).toBe(consultants[0]);
    expect(selectConsultant(consultants, 'frontend', () => 0.99)).toBe(consultants[2]);
  });

  it('возвращает null, если подходящих консультантов нет', () => {
    expect(selectConsultant(consultants, 'astrology', () => 0)).toBeNull();
  });
});
