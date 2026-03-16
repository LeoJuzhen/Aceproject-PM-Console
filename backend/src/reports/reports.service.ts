import { Injectable } from '@nestjs/common';
import { DependenciesService } from '../dependencies/dependencies.service';
import { ProjectsService } from '../projects/projects.service';
import { ResourcesService } from '../resources/resources.service';
import { CriticalPathService } from '../scheduling/critical-path.service';
import { TasksService } from '../tasks/tasks.service';

@Injectable()
export class ReportsService {
  constructor(
    private readonly projectsService: ProjectsService,
    private readonly tasksService: TasksService,
    private readonly resourcesService: ResourcesService,
    private readonly criticalPathService: CriticalPathService,
    private readonly dependenciesService: DependenciesService,
  ) {}

  async getProjectHealth(projectId: string) {
    this.projectsService.getProjectRecord(projectId);
    const tasks = await this.tasksService.listByProject(projectId);
    const resourceLoad = await this.resourcesService.getWeeklyLoad(projectId);
    const criticalPath = await this.criticalPathService.calculate(projectId);
    const now = new Date('2026-03-10T00:00:00.000Z');

    const overdueTasks = tasks.filter((task) => task.endDate && new Date(task.endDate) < now && task.status !== 'COMPLETED');
    const milestoneTasks = tasks.filter((task) => task.type === 'MILESTONE');
    const blockedTasks = tasks.filter((task) => task.status === 'BLOCKED');
    const dependencyCount = (await this.dependenciesService.listByProject(projectId)).length;

    return {
      projectId,
      overdueTaskRatio: tasks.length > 0 ? overdueTasks.length / tasks.length : 0,
      overdueTaskCount: overdueTasks.length,
      criticalPathDays: criticalPath.totalDurationDays,
      criticalPathTaskIds: criticalPath.pathTaskIds,
      milestoneSlippageCount: milestoneTasks.filter((task) => task.endDate && new Date(task.endDate) < now && task.status !== 'COMPLETED').length,
      resourceOverloadCount: resourceLoad.filter((row) => row.overloaded).length,
      blockedTaskCount: blockedTasks.length,
      dependencyCount,
    };
  }
}

