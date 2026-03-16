import { Inject, Injectable } from '@nestjs/common';
import { ActivityLogRepository } from '../persistence/activity-log.repository';
import { CreateActivityLogDto } from './create-activity-log.dto';

@Injectable()
export class ActivityLogsService {
  constructor(@Inject(ActivityLogRepository) private readonly activityLogRepository: ActivityLogRepository) {}

  async create(dto: CreateActivityLogDto) {
    return this.activityLogRepository.create(dto);
  }

  async listByProject(projectId: string) {
    return this.activityLogRepository.listByProject(projectId);
  }
}
