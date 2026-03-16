export type ActivityLogRecord = {
  id: string;
  projectId: string;
  taskId?: string;
  actorId: string;
  action: string;
  payload?: Record<string, unknown>;
  createdAt: string;
};
