import { ActivityLogRecord } from '../activity-logs/activity-log.types';
import { CreateActivityLogDto } from '../activity-logs/create-activity-log.dto';

export abstract class ActivityLogRepository {
  abstract listByProject(projectId: string): Promise<ActivityLogRecord[]>;
  abstract create(dto: CreateActivityLogDto): Promise<ActivityLogRecord>;
}
