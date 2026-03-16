import { Body, Controller, Delete, Get, Headers, Param, Patch, Post, UnauthorizedException } from '@nestjs/common';
import { CreateDependencyDto } from './dto/create-dependency.dto';
import { UpdateDependencyDto } from './dto/update-dependency.dto';
import { DependenciesService } from './dependencies.service';
import { ProjectMembersService } from '../project-members/project-members.service';
import { TasksService } from '../tasks/tasks.service';
import { AutoSchedulingService } from '../scheduling/auto-scheduling.service';

@Controller()
export class DependenciesController {
  constructor(
    private readonly dependenciesService: DependenciesService,
    private readonly projectMembersService: ProjectMembersService,
    private readonly tasksService: TasksService,
    private readonly autoSchedulingService: AutoSchedulingService,
  ) {}

  @Get('projects/:projectId/dependencies')
  async listDependencies(
    @Param('projectId') projectId: string,
    @Headers('x-user-id') userId: string | undefined,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    this.projectMembersService.assertProjectPermission(projectId, userId, 'project.gantt.read');
    return this.dependenciesService.listByProject(projectId);
  }

  @Post('projects/:projectId/dependencies')
  async createDependency(
    @Param('projectId') projectId: string,
    @Headers('x-user-id') userId: string | undefined,
    @Body() dto: CreateDependencyDto,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    this.projectMembersService.assertProjectPermission(projectId, userId, 'project.gantt.edit');
    const created = await this.dependenciesService.create(projectId, dto);
    await this.autoSchedulingService.recalculateImpacted(projectId, created.predecessorTaskId);
    return created;
  }

  @Patch('dependencies/:dependencyId')
  async updateDependency(
    @Param('dependencyId') dependencyId: string,
    @Headers('x-user-id') userId: string | undefined,
    @Body() dto: UpdateDependencyDto,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    const current = (await this.dependenciesService.listAll()).find((item) => item.id === dependencyId);
    if (!current) {
      throw new UnauthorizedException('Dependency not found');
    }

    this.projectMembersService.assertProjectPermission(current.projectId, userId, 'project.gantt.edit');
    const updated = await this.dependenciesService.update(dependencyId, dto);
    await this.autoSchedulingService.recalculateImpacted(current.projectId, updated.predecessorTaskId);
    return updated;
  }

  @Delete('dependencies/:dependencyId')
  async deleteDependency(
    @Param('dependencyId') dependencyId: string,
    @Headers('x-user-id') userId: string | undefined,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    const dependency = (await this.dependenciesService.listAll()).find((item) => item.id === dependencyId);
    if (dependency) {
      this.projectMembersService.assertProjectPermission(dependency.projectId, userId, 'project.gantt.edit');
    }

    const deleted = await this.dependenciesService.remove(dependencyId);
    await this.autoSchedulingService.recalculateImpacted(deleted.projectId, deleted.predecessorTaskId);
    return deleted;
  }
}

