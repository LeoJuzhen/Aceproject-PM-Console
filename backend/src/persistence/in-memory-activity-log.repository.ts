import { Injectable } from '@nestjs/common';
import { createId } from '../common/create-id';
import { ActivityLogRepository } from './activity-log.repository';
import { ActivityLogRecord } from '../activity-logs/activity-log.types';
import { CreateActivityLogDto } from '../activity-logs/create-activity-log.dto';

@Injectable()
export class InMemoryActivityLogRepository extends ActivityLogRepository {
  private readonly logs: ActivityLogRecord[] = [
    { id: 'activity_1', projectId: 'project_seed_1', taskId: undefined, actorId: 'user_admin_1', action: 'PROJECT_CREATED', payload: { projectId: 'project_seed_1' }, createdAt: '2026-03-10T10:15:00.000Z' },
    { id: 'activity_2', projectId: 'project_seed_1', taskId: 'task_d', actorId: 'user_admin_1', action: 'TASK_UPDATED', payload: { field: 'progressPercent', value: 20 }, createdAt: '2026-03-10T12:00:00.000Z' },
    { id: 'activity_3', projectId: 'project_seed_1', taskId: undefined, actorId: 'user_admin_1', action: 'SCHEDULE_MODE_CHANGED', payload: { scheduleMode: 'MANUAL' }, createdAt: '2026-03-10T13:20:00.000Z' },
  ];

  async listByProject(projectId: string): Promise<ActivityLogRecord[]> {
    return this.logs.filter((log) => log.projectId === projectId);
  }

  async create(dto: CreateActivityLogDto): Promise<ActivityLogRecord> {
    const log: ActivityLogRecord = {
      id: createId('activity'), projectId: dto.projectId, taskId: dto.taskId, actorId: dto.actorId,
      action: dto.action, payload: dto.payload, createdAt: new Date().toISOString(),
    };
    this.logs.unshift(log);
    return log;
  }
}
