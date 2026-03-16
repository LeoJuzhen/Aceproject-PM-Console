export type DependencyType = 'FS' | 'SS' | 'FF' | 'SF';

export type TaskDependencyRecord = {
  id: string;
  projectId: string;
  predecessorTaskId: string;
  successorTaskId: string;
  type: DependencyType;
  lagDays: number;
};
