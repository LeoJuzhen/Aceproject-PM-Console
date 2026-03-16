import { describe, expect, it } from 'vitest';
import { buildTimelineDayCells, buildTimelineTicks, classifyTimelineDay, calculateDraggedDates, calculateResizedEndDate, calculateResizedStartDate, deltaToDayOffset, GANTT_DAY_WIDTH, getDayWidth, getTimelineCaption } from './gantt-drag';

describe('gantt-drag helpers', () => {
  const calendar = {
    workingDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
    holidays: ['2026-03-12'],
  };

  it('converts pixels into whole-day offset', () => {
    expect(deltaToDayOffset(GANTT_DAY_WIDTH)).toBe(1);
    expect(deltaToDayOffset(-GANTT_DAY_WIDTH * 2)).toBe(-2);
  });

  it('classifies workday, weekend, and holiday', () => {
    expect(classifyTimelineDay('2026-03-11', calendar)).toBe('workday');
    expect(classifyTimelineDay('2026-03-14', calendar)).toBe('weekend');
    expect(classifyTimelineDay('2026-03-12', calendar)).toBe('holiday');
  });

  it('builds day cells with calendar kinds', () => {
    const cells = buildTimelineDayCells('2026-03-10', 4, calendar);
    expect(cells[2]).toMatchObject({ key: '2026-03-12', kind: 'holiday' });
  });

  it('shifts start and end together when dragging task bar', () => {
    const result = calculateDraggedDates('2026-03-10', '2026-03-14', GANTT_DAY_WIDTH * 2);
    expect(result.startDate).toBe('2026-03-12');
    expect(result.endDate).toBe('2026-03-16');
  });

  it('moves start date when resizing left edge', () => {
    const result = calculateResizedStartDate('2026-03-10', '2026-03-14', GANTT_DAY_WIDTH * 2);
    expect(result).toBe('2026-03-12');
  });

  it('does not move start past end date', () => {
    const result = calculateResizedStartDate('2026-03-10', '2026-03-14', GANTT_DAY_WIDTH * 10);
    expect(result).toBe('2026-03-14');
  });

  it('extends end date when resizing right edge', () => {
    const result = calculateResizedEndDate('2026-03-10', '2026-03-14', GANTT_DAY_WIDTH * 2);
    expect(result).toBe('2026-03-16');
  });

  it('does not resize end before start date', () => {
    const result = calculateResizedEndDate('2026-03-10', '2026-03-14', -GANTT_DAY_WIDTH * 10);
    expect(result).toBe('2026-03-10');
  });

  it('returns zoom-specific day width and caption', () => {
    expect(getDayWidth('day')).toBe(GANTT_DAY_WIDTH);
    expect(getDayWidth('week')).toBe(GANTT_DAY_WIDTH / 2);
    expect(getTimelineCaption('day')).toBe('日视图');
    expect(getTimelineCaption('week')).toBe('周视图');
  });

  it('builds grouped week ticks for week view', () => {
    const ticks = buildTimelineTicks('2026-03-10', 10, 'week');
    expect(ticks.length).toBeGreaterThan(1);
    expect(ticks[0].label.startsWith('周')).toBe(true);
    expect(ticks.every((tick) => tick.spanDays >= 1)).toBe(true);
  });
});
