import { ActivityLogRecord } from '../activity-logs/activity-log.types';

type PrismaActivityLogShape = {
  id: string;
  projectId: string;
  taskId: string | null;
  actorId: string;
  action: string;
  payload: Record<string, unknown> | null;
  createdAt: Date;
};

export function mapPrismaActivityLogToRecord(log: PrismaActivityLogShape): ActivityLogRecord {
  return {
    id: log.id,
    projectId: log.projectId,
    taskId: log.taskId ?? undefined,
    actorId: log.actorId,
    action: log.action,
    payload: log.payload ?? undefined,
    createdAt: log.createdAt.toISOString(),
  };
}
