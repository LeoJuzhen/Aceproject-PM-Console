import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ActivityLogsService } from './activity-logs.service';
import { CreateActivityLogDto } from './create-activity-log.dto';

@Controller('projects/:projectId/activity-logs')
export class ActivityLogsController {
  constructor(private readonly activityLogsService: ActivityLogsService) {}

  @Get()
  async listLogs(@Param('projectId') projectId: string) {
    return this.activityLogsService.listByProject(projectId);
  }

  @Post()
  async createLog(@Body() dto: CreateActivityLogDto) {
    return this.activityLogsService.create(dto);
  }
}
