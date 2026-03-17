export type DashboardRange = 'week' | 'month' | 'year';

export interface TrendRangeParams {
  group_by: 'day' | 'month';
  date_from: string;
  date_to: string;
  months?: number;
}

export interface DashboardRangePeriods {
  current: TrendRangeParams;
  previous: TrendRangeParams;
}

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const toIsoDate = (value: Date): string => {
  const year = value.getFullYear();
  const month = `${value.getMonth() + 1}`.padStart(2, '0');
  const day = `${value.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const addDays = (value: Date, days: number): Date => {
  const next = new Date(value);
  next.setDate(next.getDate() + days);
  return next;
};

const stripTime = (value: Date): Date => new Date(value.getFullYear(), value.getMonth(), value.getDate());

const getInclusiveDayDiff = (start: Date, end: Date): number => {
  const diff = stripTime(end).getTime() - stripTime(start).getTime();
  return Math.floor(diff / DAY_IN_MS) + 1;
};

const shiftYearClamped = (value: Date, yearOffset: number): Date => {
  const originalMonth = value.getMonth();
  const shifted = new Date(value);
  shifted.setFullYear(value.getFullYear() + yearOffset);

  if (shifted.getMonth() !== originalMonth) {
    return new Date(shifted.getFullYear(), originalMonth + 1, 0);
  }

  return shifted;
};

export const buildDashboardRangePeriods = (
  range: DashboardRange,
  nowInput: Date = new Date(),
): DashboardRangePeriods => {
  const now = stripTime(nowInput);
  const dateTo = toIsoDate(now);

  if (range === 'week') {
    const currentStart = addDays(now, -6);
    const previousEnd = addDays(currentStart, -1);
    const previousStart = addDays(previousEnd, -6);

    return {
      current: {
        group_by: 'day',
        date_from: toIsoDate(currentStart),
        date_to: dateTo,
      },
      previous: {
        group_by: 'day',
        date_from: toIsoDate(previousStart),
        date_to: toIsoDate(previousEnd),
      },
    };
  }

  if (range === 'month') {
    const currentStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const spanDays = getInclusiveDayDiff(currentStart, now);
    const previousEnd = addDays(currentStart, -1);
    const previousStart = addDays(previousEnd, -(spanDays - 1));

    return {
      current: {
        group_by: 'day',
        date_from: toIsoDate(currentStart),
        date_to: dateTo,
      },
      previous: {
        group_by: 'day',
        date_from: toIsoDate(previousStart),
        date_to: toIsoDate(previousEnd),
      },
    };
  }

  const currentStart = new Date(now.getFullYear(), 0, 1);
  const previousStart = new Date(now.getFullYear() - 1, 0, 1);
  const previousEnd = shiftYearClamped(now, -1);
  const months = now.getMonth() + 1;

  return {
    current: {
      group_by: 'month',
      months,
      date_from: toIsoDate(currentStart),
      date_to: dateTo,
    },
    previous: {
      group_by: 'month',
      months,
      date_from: toIsoDate(previousStart),
      date_to: toIsoDate(previousEnd),
    },
  };
};

export const buildDashboardChartPeriods = (range: DashboardRange, nowInput: Date = new Date()): Date[] => {
  const now = stripTime(nowInput);

  if (range === 'week') {
    return Array.from({ length: 7 }, (_, index) => addDays(now, -(6 - index)));
  }

  if (range === 'month') {
    return Array.from({ length: now.getDate() }, (_, index) => new Date(now.getFullYear(), now.getMonth(), index + 1));
  }

  return Array.from({ length: now.getMonth() + 1 }, (_, index) => new Date(now.getFullYear(), index, 1));
};

export const toDashboardIsoDate = toIsoDate;
