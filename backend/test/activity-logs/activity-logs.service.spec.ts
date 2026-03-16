import { ActivityLogsService } from '../../src/activity-logs/activity-logs.service';
import { InMemoryActivityLogRepository } from '../../src/persistence/in-memory-activity-log.repository';

describe('ActivityLogsService', () => {
  const repository = new InMemoryActivityLogRepository();
  const service = new ActivityLogsService(repository);

  it('stores task update log entry', async () => {
    const result = await service.create({
      projectId: 'project_seed_1',
      taskId: 'task_1',
      actorId: 'user_admin_1',
      action: 'TASK_UPDATED',
      payload: { field: 'status' },
    });

    expect(result.action).toBe('TASK_UPDATED');
  });

  it('stores dependency change log entry', async () => {
    await service.create({
      projectId: 'project_seed_1',
      actorId: 'user_admin_1',
      action: 'DEPENDENCY_CREATED',
      payload: { type: 'FS' },
    });

    const logs = await service.listByProject('project_seed_1');
    expect(logs.some((log) => log.action === 'DEPENDENCY_CREATED')).toBe(true);
  });

  it('stores schedule mode change log entry', async () => {
    await service.create({
      projectId: 'project_seed_1',
      actorId: 'user_admin_1',
      action: 'SCHEDULE_MODE_CHANGED',
      payload: { scheduleMode: 'AUTOMATIC' },
    });

    const logs = await service.listByProject('project_seed_1');
    expect(logs[0].action).toBe('SCHEDULE_MODE_CHANGED');
  });
});
