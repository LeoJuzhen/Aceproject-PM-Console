import { GanttZoomLevel, TimelineCalendar, buildTimelineDayCells, buildTimelineTicks, getDayWidth } from './gantt-drag';

type GanttTimelineProps = {
  baseDate: string;
  rangeDays: number;
  zoomLevel: GanttZoomLevel;
  calendar?: TimelineCalendar;
};

function getCellColor(kind: 'workday' | 'weekend' | 'holiday') {
  if (kind === 'holiday') return '#fee2e2';
  if (kind === 'weekend') return '#f1f5f9';
  return '#f8fafc';
}

export function GanttTimeline({ baseDate, rangeDays, zoomLevel, calendar }: GanttTimelineProps) {
  const ticks = buildTimelineTicks(baseDate, rangeDays, zoomLevel);
  const dayCells = buildTimelineDayCells(baseDate, rangeDays, calendar);
  const dayWidth = getDayWidth(zoomLevel);

  return (
    <div data-testid="gantt-timeline" style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', border: '1px solid #e2e8f0', background: '#ffffff' }}>
      <div style={{ display: 'flex', position: 'absolute', inset: 0 }}>
        {dayCells.map((cell) => (
          <div
            key={cell.key}
            data-testid={`timeline-day-${cell.key}`}
            data-kind={cell.kind}
            style={{ width: dayWidth, minWidth: dayWidth, background: getCellColor(cell.kind), borderRight: '1px solid #e2e8f0' }}
          />
        ))}
      </div>
      <div style={{ display: 'flex', position: 'relative', zIndex: 1 }}>
        {ticks.map((tick) => (
          <div
            key={tick.key}
            style={{
              width: tick.spanDays * dayWidth,
              minWidth: tick.spanDays * dayWidth,
              padding: '8px 0',
              textAlign: 'center',
              fontSize: 12,
              color: '#475569',
              borderRight: '1px solid #e2e8f0',
              boxSizing: 'border-box',
            }}
          >
            {tick.label}
          </div>
        ))}
      </div>
    </div>
  );
}
