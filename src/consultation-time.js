const MOSCOW_OFFSET_MILLISECONDS = 3 * 60 * 60 * 1000;
const HOUR_MILLISECONDS = 60 * 60 * 1000;
const OPENING_TIME_MILLISECONDS = 10 * HOUR_MILLISECONDS;
const LAST_START_TIME_MILLISECONDS = 18 * HOUR_MILLISECONDS;

export const validateConsultationTime = (start, now) => {
  if (start.getTime() < now.getTime()) {
    return 'время консультации не может быть в прошлом';
  }

  const moscowStart = new Date(start.getTime() + MOSCOW_OFFSET_MILLISECONDS);
  const weekday = moscowStart.getUTCDay();

  if (weekday === 0 || weekday === 6) {
    return 'консультации проходят только по будням';
  }

  const timeOfDayMilliseconds = (
    (moscowStart.getUTCHours() * 60 + moscowStart.getUTCMinutes()) * 60
    + moscowStart.getUTCSeconds()
  ) * 1000 + moscowStart.getUTCMilliseconds();

  if (
    timeOfDayMilliseconds < OPENING_TIME_MILLISECONDS
    || timeOfDayMilliseconds > LAST_START_TIME_MILLISECONDS
  ) {
    return 'время консультации должно быть с 10:00 до 18:00 по Москве';
  }

  return null;
};

export const getConsultationEnd = (start) => new Date(start.getTime() + HOUR_MILLISECONDS);
