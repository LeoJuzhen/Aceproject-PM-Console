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

export type GanttDataSet = {
  data: GanttTaskView[];
  links: GanttLinkView[];
};

export type GanttDateChangeEvent = {
  taskId: string;
  startDate?: string;
  endDate?: string;
};

export type GanttDependencyCreateEvent = {
  predecessorTaskId: string;
  successorTaskId: string;
  type: 'FS' | 'SS' | 'FF' | 'SF';
  lagDays: number;
};

export type GanttSelectionEvent = {
  taskId: string;
};

export type GanttEditEvent = {
  taskId: string;
};

export type GanttHostContract = {
  data: GanttDataSet;
  onSelectTask: (event: GanttSelectionEvent) => void;
  onEditTask: (event: GanttEditEvent) => void;
  onDateChange?: (event: GanttDateChangeEvent) => void;
  onCreateDependency?: (event: GanttDependencyCreateEvent) => void;
};
