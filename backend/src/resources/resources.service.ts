import { Injectable } from '@nestjs/common';
import { ProjectCalendarsService } from '../project-calendars/project-calendars.service';
import { ProjectsService } from '../projects/projects.service';
import { TasksService } from '../tasks/tasks.service';
import { ResourceLoadRow } from './resource.types';

@Injectable()
export class ResourcesService {
  constructor(
    private readonly tasksService: TasksService,
    private readonly projectsService: ProjectsService,
    private readonly projectCalendarsService: ProjectCalendarsService,
  ) {}

  async getWeeklyLoad(projectId: string): Promise<ResourceLoadRow[]> {
    const project = this.projectsService.getProjectRecord(projectId);
    if (project.archivedAt) {
      return [];
    }

    const calendar = this.projectCalendarsService.getByProject(projectId) ?? {
      id: `calendar_${projectId}`,
      projectId,
      workdayStartHour: 9,
      workdayEndHour: 18,
      workingDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
      holidays: [],
    };

    const capacityHours = (calendar.workdayEndHour - calendar.workdayStartHour) * calendar.workingDays.length;
    const tasks = await this.tasksService.listByProject(projectId);
    const assignedHours = tasks.reduce((sum, task) => sum + (task.estimatedHours ?? (task.durationDays ?? 1) * 8), 0);

    return [
      {
        userId: 'user_admin_1',
        userName: 'System Admin',
        period: '2026-W12',
        assignedHours,
        capacityHours,
        overloaded: assignedHours > capacityHours,
      },
    ];
  }
}

