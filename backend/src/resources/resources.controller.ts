import { Controller, Get, Param } from '@nestjs/common';
import { ResourcesService } from './resources.service';

@Controller('projects/:projectId/resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Get('load')
  async getLoad(@Param('projectId') projectId: string) {
    return this.resourcesService.getWeeklyLoad(projectId);
  }
}
