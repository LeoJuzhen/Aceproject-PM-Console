import { TaskRecord } from '../tasks/task.types';

type PrismaTaskShape = {
  id: string;
  projectId: string;
  parentTaskId: string | null;
  milestoneId: string | null;
  wbsCode: string | null;
  name: string;
  description: string | null;
  type: 'SUMMARY' | 'STANDARD' | 'MILESTONE';
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'BLOCKED' | 'COMPLETED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  startDate: Date | null;
  endDate: Date | null;
  durationDays: number | null;
  progressPercent: number;
  estimatedHours: number | null;
  actualHours: number | null;
  isManuallyScheduled: boolean;
  sortOrder: number;
  depth: number;
  createdAt: Date;
  updatedAt: Date;
};

export function mapPrismaTaskToRecord(task: PrismaTaskShape): TaskRecord {
  return {
    id: task.id,
    projectId: task.projectId,
    parentTaskId: task.parentTaskId,
    milestoneId: task.milestoneId,
    wbsCode: task.wbsCode,
    name: task.name,
    description: task.description ?? undefined,
    type: task.type,
    status: task.status,
    priority: task.priority,
    startDate: task.startDate?.toISOString() ?? null,
    endDate: task.endDate?.toISOString() ?? null,
    durationDays: task.durationDays,
    progressPercent: task.progressPercent,
    estimatedHours: task.estimatedHours,
    actualHours: task.actualHours,
    isManuallyScheduled: task.isManuallyScheduled,
    sortOrder: task.sortOrder,
    depth: task.depth,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

export function mapTaskRecordToPrismaUpdate(task: TaskRecord) {
  return {
    parentTaskId: task.parentTaskId,
    milestoneId: task.milestoneId,
    wbsCode: task.wbsCode,
    name: task.name,
    description: task.description ?? null,
    type: task.type,
    status: task.status,
    priority: task.priority,
    startDate: task.startDate ? new Date(task.startDate) : null,
    endDate: task.endDate ? new Date(task.endDate) : null,
    durationDays: task.durationDays,
    progressPercent: task.progressPercent,
    estimatedHours: task.estimatedHours,
    actualHours: task.actualHours,
    isManuallyScheduled: task.isManuallyScheduled,
    sortOrder: task.sortOrder,
    depth: task.depth,
  };
}
