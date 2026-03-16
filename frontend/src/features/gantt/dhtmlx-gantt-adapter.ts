import type { Link as DhtmlxLink, Task as DhtmlxTask } from '@dhtmlx/trial-react-gantt';
import type { CreateDependencyPayload, UpdateDependencyPayload } from './dependencies-api';
import type { GanttDependency, GanttTask } from './gantt-api';
import type { TaskDatesPayload, TaskUpdatePayload } from '../tasks/tasks-api';

const DHTMLX_LINK_TYPES = {
  FS: '0',
  SS: '1',
  FF: '2',
  SF: '3',
} as const;

const APP_LINK_TYPES = {
  '0': 'FS',
  '1': 'SS',
  '2': 'FF',
  '3': 'SF',
} as const;

function parseIsoDateToLocal(dateString?: string | null) {
  if (!dateString) {
    return undefined;
  }

  const [year, month, day] = dateString.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
}

function parseDhtmlxDateValue(value?: string | Date | null) {
  if (!value) {
    return undefined;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? undefined : value;
  }

  const dhtmlxDateMatch = value.match(/^(\d{2})-(\d{2})-(\d{4})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  if (dhtmlxDateMatch) {
    const [, day, month, year, hours = '0', minutes = '0', seconds = '0'] = dhtmlxDateMatch;
    const parsed = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hours),
      Number(minutes),
      Number(seconds),
    );
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
  }

  const isoDateMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2})(?::(\d{2}))?)?/);
  if (isoDateMatch) {
    const [, year, month, day, hours = '0', minutes = '0', seconds = '0'] = isoDateMatch;
    const parsed = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hours),
      Number(minutes),
      Number(seconds),
    );
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
  }

  const fallback = new Date(value);
  return Number.isNaN(fallback.getTime()) ? undefined : fallback;
}

function formatDateOnly(value?: string | Date | null) {
  const date = parseDhtmlxDateValue(value);
  if (!date) {
    return undefined;
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function toDhtmlxTaskType(type: GanttTask['type']) {
  if (type === 'SUMMARY') return 'project';
  if (type === 'MILESTONE') return 'milestone';
  return 'task';
}

function fromDhtmlxTaskType(type?: string): 'SUMMARY' | 'STANDARD' | 'MILESTONE' {
  if (type === 'project') return 'SUMMARY';
  if (type === 'milestone') return 'MILESTONE';
  return 'STANDARD';
}

function getDurationDays(startDate?: string | Date | null, endDate?: string | Date | null) {
  const start = parseDhtmlxDateValue(startDate);
  const end = parseDhtmlxDateValue(endDate);
  if (!start || !end) {
    return 1;
  }

  const diff = end.getTime() - start.getTime();
  return Math.max(Math.round(diff / 86400000) + 1, 1);
}

function toDhtmlxLinkType(type: string) {
  if (type === 'SS' || type === 'FF' || type === 'SF' || type === 'FS') {
    return DHTMLX_LINK_TYPES[type];
  }

  return DHTMLX_LINK_TYPES.FS;
}

export function toDhtmlxTask(task: GanttTask): DhtmlxTask {
  const startDate = parseIsoDateToLocal(task.startDate);
  const endDate = parseIsoDateToLocal(task.endDate);

  return {
    id: task.id,
    text: task.name,
    parent: task.parentTaskId ?? 0,
    start_date: startDate,
    end_date: endDate,
    duration: getDurationDays(startDate, endDate),
    progress: task.progressPercent / 100,
    progressPercent: task.progressPercent,
    type: toDhtmlxTaskType(task.type),
    status: task.status,
    priority: task.priority ?? 'MEDIUM',
    description: task.description ?? '',
    open: true,
  };
}

export function toDhtmlxLink(dependency: GanttDependency): DhtmlxLink {
  return {
    id: dependency.id,
    source: dependency.predecessorTaskId,
    target: dependency.successorTaskId,
    type: toDhtmlxLinkType(dependency.type),
    lag: dependency.lagDays,
  };
}

export function getTaskUpdatePayload(task: DhtmlxTask, originalTask?: GanttTask | null): TaskUpdatePayload | null {
  const nextPayload: TaskUpdatePayload = {
    name: String(task.text ?? ''),
    description: typeof task.description === 'string' ? task.description : '',
    status: (task.status as TaskUpdatePayload['status']) ?? 'NOT_STARTED',
    priority: (task.priority as TaskUpdatePayload['priority']) ?? 'MEDIUM',
    progressPercent:
      typeof task.progressPercent === 'number'
        ? task.progressPercent
        : Math.round((typeof task.progress === 'number' ? task.progress : 0) * 100),
  };

  if (!originalTask) {
    return nextPayload;
  }

  const didChange =
    nextPayload.name !== originalTask.name
    || nextPayload.description !== (originalTask.description ?? '')
    || nextPayload.status !== originalTask.status
    || nextPayload.priority !== (originalTask.priority ?? 'MEDIUM')
    || nextPayload.progressPercent !== originalTask.progressPercent;

  return didChange ? nextPayload : null;
}

export function getTaskDatesPayload(task: DhtmlxTask, originalTask?: GanttTask | null): TaskDatesPayload | null {
  const nextStartDate = formatDateOnly(task.start_date);
  const nextEndDate = formatDateOnly(task.end_date);

  if (!originalTask) {
    return {
      startDate: nextStartDate,
      endDate: nextEndDate,
    };
  }

  const originalStartDate = originalTask.startDate?.slice(0, 10);
  const originalEndDate = originalTask.endDate?.slice(0, 10);
  const didChange = nextStartDate !== originalStartDate || nextEndDate !== originalEndDate;

  return didChange
    ? {
        startDate: nextStartDate,
        endDate: nextEndDate,
      }
    : null;
}

export function getCreateTaskPayload(task: DhtmlxTask) {
  return {
    name: String(task.text ?? '新任务'),
    parentTaskId: task.parent && task.parent !== 0 ? String(task.parent) : undefined,
    description: typeof task.description === 'string' ? task.description : undefined,
    type: fromDhtmlxTaskType(task.type),
    priority: (task.priority as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL') ?? 'MEDIUM',
    durationDays: getDurationDays(task.start_date, task.end_date),
  };
}

export function getCreateDependencyPayload(link: DhtmlxLink): CreateDependencyPayload {
  return {
    predecessorTaskId: String(link.source),
    successorTaskId: String(link.target),
    type: APP_LINK_TYPES[link.type as keyof typeof APP_LINK_TYPES] ?? 'FS',
    lagDays: typeof link.lag === 'number' ? link.lag : 0,
  };
}

export function getUpdateDependencyPayload(link: DhtmlxLink): UpdateDependencyPayload {
  return getCreateDependencyPayload(link);
}
