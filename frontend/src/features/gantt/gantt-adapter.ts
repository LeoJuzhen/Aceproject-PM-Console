export type GanttTaskView = {
  id: string;
  text: string;
  start_date: string;
  end_date: string;
  progress: number;
  parent: string | number;
  open: boolean;
};

export type GanttLinkView = {
  id: string;
  source: string;
  target: string;
  type: string;
};

export function toGanttTask(task: {
  id: string;
  name: string;
  parentTaskId?: string | null;
  startDate: string | null;
  endDate: string | null;
  progressPercent: number;
}): GanttTaskView {
  return {
    id: task.id,
    text: task.name,
    start_date: task.startDate ?? '',
    end_date: task.endDate ?? '',
    progress: task.progressPercent / 100,
    parent: task.parentTaskId ?? 0,
    open: true,
  };
}

export function toGanttLink(dependency: {
  id: string;
  predecessorTaskId: string;
  successorTaskId: string;
  type: string;
}): GanttLinkView {
  return {
    id: dependency.id,
    source: dependency.predecessorTaskId,
    target: dependency.successorTaskId,
    type: dependency.type,
  };
}
