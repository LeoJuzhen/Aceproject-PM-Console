export type TaskType = 'SUMMARY' | 'STANDARD' | 'MILESTONE';
export type TaskStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'BLOCKED' | 'COMPLETED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type TaskRecord = {
  id: string;
  projectId: string;
  parentTaskId: string | null;
  milestoneId: string | null;
  wbsCode: string | null;
  name: string;
  description?: string;
  type: TaskType;
  status: TaskStatus;
  priority: TaskPriority;
  startDate: string | null;
  endDate: string | null;
  durationDays: number | null;
  progressPercent: number;
  estimatedHours: number | null;
  actualHours: number | null;
  isManuallyScheduled: boolean;
  sortOrder: number;
  depth: number;
  createdAt: string;
  updatedAt: string;
};

export type WbsNode = TaskRecord & {
  children: WbsNode[];
};
