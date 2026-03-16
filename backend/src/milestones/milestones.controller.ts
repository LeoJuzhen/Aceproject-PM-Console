import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CreateMilestoneDto } from './create-milestone.dto';
import { MilestonesService } from './milestones.service';

@Controller('projects/:projectId/milestones')
export class MilestonesController {
  constructor(private readonly milestonesService: MilestonesService) {}

  @Get()
  async listMilestones(@Param('projectId') projectId: string) {
    return this.milestonesService.listByProject(projectId);
  }

  @Post()
  async createMilestone(@Param('projectId') projectId: string, @Body() dto: CreateMilestoneDto) {
    return this.milestonesService.create(projectId, dto);
  }
}
