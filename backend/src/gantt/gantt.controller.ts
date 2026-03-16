import { Body, Controller, Get, Headers, Param, Patch, UnauthorizedException } from '@nestjs/common';
import { DependenciesService } from '../dependencies/dependencies.service';
import { ProjectMembersService } from '../project-members/project-members.service';
import { TasksService } from '../tasks/tasks.service';
import { UpdateTaskDatesDto } from '../tasks/dto/update-task-dates.dto';
import { ManualSchedulingService } from '../scheduling/manual-scheduling.service';

@Controller()
export class GanttController {
  constructor(
    private readonly tasksService: TasksService,
    private readonly dependenciesService: DependenciesService,
    private readonly manualSchedulingService: ManualSchedulingService,
    private readonly projectMembersService: ProjectMembersService,
  ) {}

  @Get('projects/:projectId/gantt')
  async getGanttData(
    @Param('projectId') projectId: string,
    @Headers('x-user-id') userId: string | undefined,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    this.projectMembersService.assertProjectPermission(projectId, userId, 'project.gantt.read');

    return {
      tasks: await this.tasksService.listByProject(projectId),
      dependencies: await this.dependenciesService.listByProject(projectId),
    };
  }

  @Patch('tasks/:taskId/dates')
  async updateTaskDates(
    @Param('taskId') taskId: string,
    @Headers('x-user-id') userId: string | undefined,
    @Body() dto: UpdateTaskDatesDto,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    const task = await this.tasksService.findById(taskId);
    this.projectMembersService.assertProjectPermission(task.projectId, userId, 'project.gantt.edit');
    return this.manualSchedulingService.updateTaskDates(taskId, dto);
  }
}
