import { Alert, Button, Card, Progress, Space, Table, Tag, Typography } from 'antd';
import { UIEvent, useEffect, useMemo, useRef, useState } from 'react';
import { GanttDataSet, GanttDateChangeEvent, GanttDependencyCreateEvent } from './gantt-engine';
import {
  buildTimelineDayCells,
  calculateDraggedDates,
  calculateResizedEndDate,
  calculateResizedStartDate,
  daysBetween,
  GanttZoomLevel,
  getDayWidth,
  getTimelineCaption,
  TimelineCalendar,
} from './gantt-drag';
import { GanttTimeline } from './gantt-timeline';

type GanttHostRow = {
  key: string;
  name: string;
  startDate: string;
  endDate: string;
  dependency: string;
  critical: boolean;
};

type GanttHostProps = {
  rows: GanttHostRow[];
  ganttData: GanttDataSet;
  renderMode?: 'table' | 'gantt';
  zoomLevel?: GanttZoomLevel;
  calendar?: TimelineCalendar;
  onEditTask?: (taskId: string) => void;
  onSelectTask: (taskId: string) => void;
  onDateChange?: (event: GanttDateChangeEvent) => void;
  onCreateDependency?: (event: GanttDependencyCreateEvent) => void;
  onStartDependency?: (taskId: string) => void;
  dependencySourceTaskId?: string | null;
  showCriticalPath?: boolean;
  criticalTaskIds?: string[];
  readOnly?: boolean;
};

type DragState = {
  taskId: string;
  mode: 'move' | 'resize-start' | 'resize-end';
  pointerStartX: number;
  startDate: string;
  endDate: string;
};

const GANTT_META_COLUMN_WIDTH = 320;
const GANTT_ROW_GAP = 16;
const GANTT_CANVAS_HEIGHT = 72;
const GANTT_CARD_BODY_INSET = 12;

function shiftDate(dateString: string, offsetDays: number) {
  const date = new Date(dateString);
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

function getCellColor(kind: 'workday' | 'weekend' | 'holiday') {
  if (kind === 'holiday') return '#fee2e2';
  if (kind === 'weekend') return '#f1f5f9';
  return '#ffffff';
}

function PlaceholderGanttBoard({
  ganttData,
  zoomLevel = 'day',
  calendar,
  onEditTask,
  onSelectTask,
  onDateChange,
  onCreateDependency,
  onStartDependency,
  dependencySourceTaskId,
  showCriticalPath,
  criticalTaskIds = [],
  readOnly = false,
}: Pick<
  GanttHostProps,
  | 'ganttData'
  | 'zoomLevel'
  | 'calendar'
  | 'onEditTask'
  | 'onSelectTask'
  | 'onDateChange'
  | 'onCreateDependency'
  | 'onStartDependency'
  | 'dependencySourceTaskId'
  | 'showCriticalPath'
  | 'criticalTaskIds'
  | 'readOnly'
>) {
  const criticalSet = new Set(criticalTaskIds);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [previewDates, setPreviewDates] = useState<Record<string, { startDate: string; endDate: string }>>({});
  const dragStateRef = useRef<DragState | null>(null);
  const headerScrollRef = useRef<HTMLDivElement | null>(null);
  const dayWidth = getDayWidth(zoomLevel);
  const allowEdit = !readOnly;

  const timelineBaseDate = useMemo(() => {
    const dates = ganttData.data.map((task) => task.start_date).filter(Boolean).sort();
    return dates[0] ?? '2026-03-10';
  }, [ganttData.data]);

  const timelineRangeDays = useMemo(() => {
    const endDates = ganttData.data.map((task) => task.end_date).filter(Boolean).sort();
    const maxEndDate = endDates[endDates.length - 1] ?? timelineBaseDate;
    return Math.max(daysBetween(timelineBaseDate, maxEndDate), 1);
  }, [ganttData.data, timelineBaseDate]);

  const timelineWidth = (timelineRangeDays + 1) * dayWidth;
  const dayCells = buildTimelineDayCells(timelineBaseDate, timelineRangeDays, calendar);
  const boardWidth = GANTT_META_COLUMN_WIDTH + GANTT_ROW_GAP + timelineWidth + GANTT_CARD_BODY_INSET * 2;

  useEffect(() => {
    dragStateRef.current = dragState;
  }, [dragState]);

  useEffect(() => {
    function handlePointerMove(event: PointerEvent) {
      const currentDrag = dragStateRef.current;
      if (!currentDrag || !allowEdit) return;

      const deltaX = event.clientX - currentDrag.pointerStartX;
      if (currentDrag.mode === 'move') {
        const nextDates = calculateDraggedDates(currentDrag.startDate, currentDrag.endDate, deltaX, dayWidth);
        setPreviewDates((current) => ({ ...current, [currentDrag.taskId]: nextDates }));
      } else if (currentDrag.mode === 'resize-start') {
        const nextStartDate = calculateResizedStartDate(currentDrag.startDate, currentDrag.endDate, deltaX, dayWidth);
        setPreviewDates((current) => ({
          ...current,
          [currentDrag.taskId]: { startDate: nextStartDate, endDate: currentDrag.endDate },
        }));
      } else {
        const nextEndDate = calculateResizedEndDate(currentDrag.startDate, currentDrag.endDate, deltaX, dayWidth);
        setPreviewDates((current) => ({
          ...current,
          [currentDrag.taskId]: { startDate: currentDrag.startDate, endDate: nextEndDate },
        }));
      }
    }

    function handlePointerUp() {
      const currentDrag = dragStateRef.current;
      if (!currentDrag) return;

      const preview = previewDates[currentDrag.taskId];
      if (preview && allowEdit) {
        onDateChange?.({ taskId: currentDrag.taskId, startDate: preview.startDate, endDate: preview.endDate });
      }

      dragStateRef.current = null;
      setDragState(null);
      setPreviewDates((current) => {
        const next = { ...current };
        delete next[currentDrag.taskId];
        return next;
      });
    }

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [allowEdit, dayWidth, onDateChange, previewDates]);

  const handleBodyScroll = (event: UIEvent<HTMLDivElement>) => {
    const scrollLeft = event.currentTarget.scrollLeft;
    if (headerScrollRef.current) {
      headerScrollRef.current.scrollLeft = scrollLeft;
    }
  };

  const startDrag = (nextDragState: DragState) => {
    if (!allowEdit) {
      return;
    }

    dragStateRef.current = nextDragState;
    setDragState(nextDragState);
  };

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="middle">
      <Alert
        type="info"
        showIcon
        message={`甘特宿主模式 · ${getTimelineCaption(zoomLevel)}`}
        description="支持拖拽整体平移任务条，拖拽左右拉伸柄修改起止日期，并可切换日/周视图。"
      />
      <div data-testid="gantt-header-scroll" ref={headerScrollRef} style={{ overflowX: 'hidden' }}>
        <div style={{ width: boardWidth }}>
          <div
            data-testid="gantt-header-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: `${GANTT_META_COLUMN_WIDTH}px ${timelineWidth}px`,
              columnGap: GANTT_ROW_GAP,
              alignItems: 'end',
              paddingLeft: GANTT_CARD_BODY_INSET,
              paddingRight: GANTT_CARD_BODY_INSET,
            }}
          >
            <div data-testid="gantt-header-sidebar" style={{ width: GANTT_META_COLUMN_WIDTH, minWidth: GANTT_META_COLUMN_WIDTH, paddingInline: 12 }}>
              <Typography.Text type="secondary">任务信息</Typography.Text>
            </div>
            <GanttTimeline baseDate={timelineBaseDate} rangeDays={timelineRangeDays} zoomLevel={zoomLevel} calendar={calendar} />
          </div>
        </div>
      </div>
      <div data-testid="gantt-body-scroll" onScroll={handleBodyScroll} style={{ overflowX: 'auto', overflowY: 'hidden', paddingBottom: 4 }}>
        <div style={{ width: boardWidth }}>
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            {ganttData.data.map((task) => {
              const preview = previewDates[task.id];
              const shownStart = preview?.startDate ?? task.start_date;
              const shownEnd = preview?.endDate ?? task.end_date;
              const isCritical = showCriticalPath && criticalSet.has(task.id);
              const isDependencySource = dependencySourceTaskId === task.id;
              const canLinkToCurrent = Boolean(dependencySourceTaskId && dependencySourceTaskId !== task.id);
              const leftDays = daysBetween(timelineBaseDate, shownStart);
              const durationDays = Math.max(daysBetween(shownStart, shownEnd) + 1, 1);
              const barLeft = leftDays * dayWidth;
              const barWidth = durationDays * dayWidth;

              return (
                <Card key={task.id} size="small" onClick={() => onSelectTask(task.id)} style={{ borderColor: isCritical ? '#ef4444' : isDependencySource ? '#2563eb' : undefined }}>
                  <div style={{ display: 'grid', gridTemplateColumns: `${GANTT_META_COLUMN_WIDTH}px ${timelineWidth}px`, columnGap: GANTT_ROW_GAP, alignItems: 'stretch' }}>
                    <div data-testid={`gantt-row-sidebar-${task.id}`} style={{ width: GANTT_META_COLUMN_WIDTH, minWidth: GANTT_META_COLUMN_WIDTH, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12, paddingInline: 12 }}>
                      <div>
                        <Typography.Text strong>{task.text}</Typography.Text>
                        <div><Typography.Text type="secondary">{shownStart} → {shownEnd}</Typography.Text></div>
                      </div>
                      <Progress percent={Math.round(task.progress * 100)} size="small" />
                      {allowEdit ? (
                        <Space wrap>
                          <Button size="small" onClick={(event) => { event.stopPropagation(); if (!shownStart || !shownEnd) return; onDateChange?.({ taskId: task.id, startDate: shiftDate(shownStart, -1), endDate: shiftDate(shownEnd, -1) }); }}>提前 1 天</Button>
                          <Button size="small" onClick={(event) => { event.stopPropagation(); if (!shownStart || !shownEnd) return; onDateChange?.({ taskId: task.id, startDate: shiftDate(shownStart, 1), endDate: shiftDate(shownEnd, 1) }); }}>延后 1 天</Button>
                          <Button size="small" onClick={(event) => { event.stopPropagation(); if (!shownStart) return; onDateChange?.({ taskId: task.id, startDate: shiftDate(shownStart, 1) }); }}>推迟开始 1 天</Button>
                          <Button size="small" onClick={(event) => { event.stopPropagation(); if (!shownStart) return; onDateChange?.({ taskId: task.id, startDate: shiftDate(shownStart, -1) }); }}>提前开始 1 天</Button>
                          <Button size="small" onClick={(event) => { event.stopPropagation(); onStartDependency?.(task.id); }}>设为依赖来源</Button>
                          {canLinkToCurrent ? (
                            <Button size="small" type="dashed" onClick={(event) => { event.stopPropagation(); if (!dependencySourceTaskId) return; onCreateDependency?.({ predecessorTaskId: dependencySourceTaskId, successorTaskId: task.id, type: 'FS', lagDays: 0 }); }}>创建依赖到当前</Button>
                          ) : null}
                          {onEditTask ? (
                            <Button size="small" type="primary" onClick={(event) => { event.stopPropagation(); onEditTask(task.id); }}>编辑</Button>
                          ) : null}
                        </Space>
                      ) : null}
                    </div>
                    <div data-testid={`gantt-row-canvas-${task.id}`} style={{ position: 'relative', width: timelineWidth, minWidth: timelineWidth, height: GANTT_CANVAS_HEIGHT, borderRadius: 12, overflow: 'hidden', border: '1px solid #e2e8f0', background: '#ffffff' }}>
                      <div style={{ display: 'flex', position: 'absolute', inset: 0 }}>
                        {dayCells.map((cell) => (
                          <div key={cell.key} style={{ width: dayWidth, minWidth: dayWidth, background: getCellColor(cell.kind), borderRight: '1px solid #e2e8f0' }} />
                        ))}
                      </div>
                      <div
                        data-testid={`gantt-bar-${task.id}`}
                        style={{
                          position: 'absolute',
                          left: barLeft,
                          top: 18,
                          width: barWidth,
                          height: 24,
                          borderRadius: 999,
                          background: isCritical ? '#ef4444' : '#2563eb',
                          color: '#fff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingInline: 8,
                          cursor: allowEdit ? 'grab' : 'default',
                        }}
                        onPointerDown={allowEdit ? (event) => { event.stopPropagation(); startDrag({ taskId: task.id, mode: 'move', pointerStartX: event.clientX, startDate: shownStart, endDate: shownEnd }); } : undefined}
                      >
                        <span data-testid={`gantt-resize-start-${task.id}`} style={{ width: 6, height: 18, borderRadius: 999, background: 'rgba(255,255,255,0.7)', cursor: allowEdit ? 'ew-resize' : 'default' }} onPointerDown={allowEdit ? (event) => { event.stopPropagation(); startDrag({ taskId: task.id, mode: 'resize-start', pointerStartX: event.clientX, startDate: shownStart, endDate: shownEnd }); } : undefined} />
                        <span style={{ flex: 1, textAlign: 'center', fontSize: 12 }}>{task.text}</span>
                        <span data-testid={`gantt-resize-${task.id}`} style={{ width: 6, height: 18, borderRadius: 999, background: 'rgba(255,255,255,0.7)', cursor: allowEdit ? 'ew-resize' : 'default' }} onPointerDown={allowEdit ? (event) => { event.stopPropagation(); startDrag({ taskId: task.id, mode: 'resize-end', pointerStartX: event.clientX, startDate: shownStart, endDate: shownEnd }); } : undefined} />
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </Space>
        </div>
      </div>
    </Space>
  );
}

export function GanttHost({
  rows,
  ganttData,
  renderMode = 'table',
  zoomLevel = 'day',
  calendar,
  onEditTask,
  onSelectTask,
  onDateChange,
  onCreateDependency,
  onStartDependency,
  dependencySourceTaskId,
  showCriticalPath,
  criticalTaskIds,
  readOnly = false,
}: GanttHostProps) {
  if (renderMode === 'gantt') {
    return (
      <PlaceholderGanttBoard
        ganttData={ganttData}
        zoomLevel={zoomLevel}
        calendar={calendar}
        onEditTask={onEditTask}
        onSelectTask={onSelectTask}
        onDateChange={onDateChange}
        onCreateDependency={onCreateDependency}
        onStartDependency={onStartDependency}
        dependencySourceTaskId={dependencySourceTaskId}
        showCriticalPath={showCriticalPath}
        criticalTaskIds={criticalTaskIds}
        readOnly={readOnly}
      />
    );
  }

  const columns = [
    { title: '任务', dataIndex: 'name', key: 'name' },
    { title: '开始', dataIndex: 'startDate', key: 'startDate' },
    { title: '结束', dataIndex: 'endDate', key: 'endDate' },
    { title: '依赖', dataIndex: 'dependency', key: 'dependency' },
    { title: '关键路径', dataIndex: 'critical', key: 'critical', render: (critical: boolean) => (critical ? <Tag color="red">关键</Tag> : <Tag>普通</Tag>) },
    ...(readOnly || !onEditTask ? [] : [{ title: '操作', key: 'actions', render: (_: unknown, record: GanttHostRow) => <a onClick={() => onEditTask(record.key)}>编辑</a> }]),
  ];

  return <Table columns={columns} dataSource={rows} rowKey="key" pagination={false} onRow={(record) => ({ onClick: () => onSelectTask(record.key) })} />;
}
