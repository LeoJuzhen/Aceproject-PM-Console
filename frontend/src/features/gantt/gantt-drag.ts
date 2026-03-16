export const GANTT_DAY_WIDTH = 18;

export type DragMode = 'move' | 'resize-start' | 'resize-end';
export type GanttZoomLevel = 'day' | 'week';
export type TimelineDayKind = 'workday' | 'weekend' | 'holiday';
export type TimelineCalendar = {
  workingDays: string[];
  holidays: string[];
};

export type TimelineTick = {
  key: string;
  label: string;
  spanDays: number;
};

export type TimelineDayCell = {
  key: string;
  label: string;
  kind: TimelineDayKind;
};

const weekdayCodes = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'] as const;

export function getDayWidth(zoomLevel: GanttZoomLevel) {
  return zoomLevel === 'week' ? GANTT_DAY_WIDTH / 2 : GANTT_DAY_WIDTH;
}

export function getTimelineCaption(zoomLevel: GanttZoomLevel) {
  return zoomLevel === 'week' ? '周视图' : '日视图';
}

export function daysBetween(startDate: string, endDate: string) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return Math.max(Math.round((end.getTime() - start.getTime()) / 86400000), 0);
}

export function shiftIsoDate(dateString: string, offsetDays: number) {
  const date = new Date(dateString);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

function formatDayLabel(dateString: string) {
  const date = new Date(dateString);
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${month}-${day}`;
}

function getWeekOfYear(date: Date) {
  const firstDay = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const passedDays = Math.floor((date.getTime() - firstDay.getTime()) / 86400000);
  return Math.floor((passedDays + firstDay.getUTCDay()) / 7) + 1;
}

export function classifyTimelineDay(dateString: string, calendar?: TimelineCalendar): TimelineDayKind {
  if (!calendar) {
    return 'workday';
  }

  if (calendar.holidays.includes(dateString)) {
    return 'holiday';
  }

  const dayCode = weekdayCodes[new Date(dateString).getUTCDay()];
  return calendar.workingDays.includes(dayCode) ? 'workday' : 'weekend';
}

export function buildTimelineDayCells(baseDate: string, rangeDays: number, calendar?: TimelineCalendar): TimelineDayCell[] {
  return Array.from({ length: rangeDays + 1 }, (_, index) => {
    const current = shiftIsoDate(baseDate, index);
    return {
      key: current,
      label: formatDayLabel(current),
      kind: classifyTimelineDay(current, calendar),
    };
  });
}

export function buildTimelineTicks(baseDate: string, rangeDays: number, zoomLevel: GanttZoomLevel): TimelineTick[] {
  if (zoomLevel === 'day') {
    return Array.from({ length: rangeDays + 1 }, (_, index) => {
      const current = shiftIsoDate(baseDate, index);
      return {
        key: current,
        label: formatDayLabel(current),
        spanDays: 1,
      };
    });
  }

  const ticks: TimelineTick[] = [];
  let cursor = 0;
  while (cursor <= rangeDays) {
    const currentDate = new Date(shiftIsoDate(baseDate, cursor));
    const currentWeek = getWeekOfYear(currentDate);
    const currentYear = currentDate.getUTCFullYear();
    let spanDays = 1;

    while (cursor + spanDays <= rangeDays) {
      const nextDate = new Date(shiftIsoDate(baseDate, cursor + spanDays));
      if (getWeekOfYear(nextDate) !== currentWeek || nextDate.getUTCFullYear() !== currentYear) {
        break;
      }
      spanDays += 1;
    }

    ticks.push({
      key: `${currentYear}-W${currentWeek}`,
      label: `周 ${currentWeek}`,
      spanDays,
    });

    cursor += spanDays;
  }

  return ticks;
}

export function deltaToDayOffset(deltaX: number, dayWidth: number = GANTT_DAY_WIDTH) {
  return Math.round(deltaX / dayWidth);
}

export function calculateDraggedDates(startDate: string, endDate: string, deltaX: number, dayWidth: number = GANTT_DAY_WIDTH) {
  const offset = deltaToDayOffset(deltaX, dayWidth);
  return {
    startDate: shiftIsoDate(startDate, offset),
    endDate: shiftIsoDate(endDate, offset),
  };
}

export function calculateResizedStartDate(startDate: string, endDate: string, deltaX: number, dayWidth: number = GANTT_DAY_WIDTH) {
  const offset = deltaToDayOffset(deltaX, dayWidth);
  const originalDuration = daysBetween(startDate, endDate);
  const maxOffset = originalDuration;
  const clampedOffset = Math.min(offset, maxOffset);
  return shiftIsoDate(startDate, clampedOffset);
}

export function calculateResizedEndDate(startDate: string, endDate: string, deltaX: number, dayWidth: number = GANTT_DAY_WIDTH) {
  const offset = deltaToDayOffset(deltaX, dayWidth);
  const originalDuration = daysBetween(startDate, endDate);
  const nextDuration = Math.max(originalDuration + offset, 0);
  return shiftIsoDate(startDate, nextDuration);
}
