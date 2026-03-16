import { DependenciesService } from '../../src/dependencies/dependencies.service';
import { ProjectCalendarsService } from '../../src/project-calendars/project-calendars.service';
import { ProjectMembersService } from '../../src/project-members/project-members.service';
import { ProjectsService } from '../../src/projects/projects.service';
import { ReportsService } from '../../src/reports/reports.service';
import { ResourcesService } from '../../src/resources/resources.service';
import { InMemoryDependencyRepository } from '../../src/persistence/in-memory-dependency.repository';
import { InMemoryTaskRepository } from '../../src/persistence/in-memory-task.repository';
import { DependencyValidatorService } from '../../src/scheduling/dependency-validator.service';
import { CriticalPathService } from '../../src/scheduling/critical-path.service';
import { TasksService } from '../../src/tasks/tasks.service';
import { UsersService } from '../../src/users/users.service';

describe('ReportsService', () => {
  const taskRepository = new InMemoryTaskRepository();
  const tasksService = new TasksService(taskRepository);
  const dependencyValidator = new DependencyValidatorService(tasksService);
  const dependencyRepository = new InMemoryDependencyRepository();
  const dependenciesService = new DependenciesService(dependencyValidator, dependencyRepository);
  const usersService = new UsersService();
  const projectMembersService = new ProjectMembersService(usersService);
  const projectsService = new ProjectsService(projectMembersService);
  const calendarsService = new ProjectCalendarsService();
  const resourcesService = new ResourcesService(tasksService, projectsService, calendarsService);
  const criticalPathService = new CriticalPathService(tasksService, dependenciesService);
  const service = new ReportsService(projectsService, tasksService, resourcesService, criticalPathService, dependenciesService);

  it('aggregates overdue task ratio and health metrics', async () => {
    const taskA = await tasksService.create('project_seed_1', { name: 'Build API', durationDays: 4 }, 0, 0);
    taskA.endDate = '2026-03-08T00:00:00.000Z';
    taskA.status = 'IN_PROGRESS';
    const taskB = await tasksService.create('project_seed_1', { name: 'Critical UI', durationDays: 5 }, 0, 1);
    taskB.status = 'BLOCKED';
    const taskC = await tasksService.create('project_seed_1', { name: 'Launch', durationDays: 1, type: 'MILESTONE' }, 0, 2);
    taskC.endDate = '2026-03-09T00:00:00.000Z';
    await dependenciesService.create('project_seed_1', { predecessorTaskId: taskA.id, successorTaskId: taskB.id, type: 'FS', lagDays: 0 });

    const result = await service.getProjectHealth('project_seed_1');
    expect(result.overdueTaskCount).toBeGreaterThan(0);
    expect(result.blockedTaskCount).toBe(1);
    expect(result.dependencyCount).toBeGreaterThan(0);
  });
});
