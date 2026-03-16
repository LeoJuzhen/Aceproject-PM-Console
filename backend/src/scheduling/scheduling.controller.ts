import { Body, Controller, Param, Post } from '@nestjs/common';
import { AutoSchedulingService } from './auto-scheduling.service';

@Controller('projects/:projectId/schedule')
export class SchedulingController {
  constructor(private readonly autoSchedulingService: AutoSchedulingService) {}

  @Post('recalculate')
  async recalculate(@Param('projectId') projectId: string, @Body() _body?: Record<string, never>) {
    return this.autoSchedulingService.recalculate(projectId);
  }
}
