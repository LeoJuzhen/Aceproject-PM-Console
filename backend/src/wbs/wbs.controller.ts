import { Body, Controller, Get, Headers, Param, Post, UnauthorizedException } from '@nestjs/common';
import { CreateTaskDto } from '../tasks/dto/create-task.dto';
import { WbsService } from './wbs.service';

@Controller('projects/:projectId/wbs')
export class WbsController {
  constructor(private readonly wbsService: WbsService) {}

  @Get()
  async getProjectWbs(
    @Param('projectId') projectId: string,
    @Headers('x-user-id') userId: string | undefined,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.wbsService.getTree(projectId, userId);
  }

  @Post()
  async createWbsTask(
    @Param('projectId') projectId: string,
    @Headers('x-user-id') userId: string | undefined,
    @Body() dto: CreateTaskDto,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.wbsService.createTask(projectId, userId, dto);
  }
}
