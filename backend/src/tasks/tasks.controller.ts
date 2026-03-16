import { Body, Controller, Headers, Param, Patch, Post, UnauthorizedException } from '@nestjs/common';
import { ProjectMembersService } from '../project-members/project-members.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { WbsService } from '../wbs/wbs.service';
import { TasksService } from './tasks.service';

@Controller()
export class TasksController {
  constructor(
    private readonly tasksService: TasksService,
    private readonly wbsService: WbsService,
    private readonly projectMembersService: ProjectMembersService,
  ) {}

  @Post('projects/:projectId/tasks')
  async createTask(
    @Param('projectId') projectId: string,
    @Headers('x-user-id') userId: string | undefined,
    @Body() dto: CreateTaskDto,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.wbsService.createTask(projectId, userId, dto);
  }

  @Patch('tasks/:taskId')
  async updateTask(
    @Param('taskId') taskId: string,
    @Headers('x-user-id') userId: string | undefined,
    @Body() dto: UpdateTaskDto,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    const task = await this.tasksService.findById(taskId);
    this.projectMembersService.assertProjectPermission(task.projectId, userId, 'project.gantt.edit');
    return this.tasksService.update(taskId, dto);
  }
}
