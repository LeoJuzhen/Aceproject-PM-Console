import { DependenciesService } from '../../src/dependencies/dependencies.service';
import { InMemoryDependencyRepository } from '../../src/persistence/in-memory-dependency.repository';
import { InMemoryTaskRepository } from '../../src/persistence/in-memory-task.repository';
import { ProjectCalendarsService } from '../../src/project-calendars/project-calendars.service';
import { ProjectMembersService } from '../../src/project-members/project-members.service';
import { AutoSchedulingService } from '../../src/scheduling/auto-scheduling.service';
import { BusinessCalendarService } from '../../src/scheduling/business-calendar.service';
import { DependencyValidatorService } from '../../src/scheduling/dependency-validator.service';
import { TaskRollupService } from '../../src/tasks/task-rollup.service';
import { TasksService } from '../../src/tasks/tasks.service';
import { DependenciesController } from '../../src/dependencies/dependencies.controller';
import { UsersService } from '../../src/users/users.service';

describe('DependenciesController', () => {
  const usersService = new UsersService();
  const projectMembersService = new ProjectMembersService(usersService);
  const taskRepository = new InMemoryTaskRepository();
  const tasksService = new TasksService(taskRepository);
  const dependencyRepository = new InMemoryDependencyRepository();
  const dependencyValidatorService = new DependencyValidatorService(tasksService);
  const dependenciesService = new DependenciesService(dependencyValidatorService, dependencyRepository);
  const calendarsService = new ProjectCalendarsService();
  const businessCalendarService = new BusinessCalendarService();
  const taskRollupService = new TaskRollupService();
  const autoSchedulingService = new AutoSchedulingService(
    tasksService,
    dependenciesService,
    calendarsService,
    businessCalendarService,
    taskRollupService,
  );
  const controller = new DependenciesController(
    dependenciesService,
    projectMembersService,
    tasksService,
    autoSchedulingService,
  );

  it('allows system-level project managers to create dependencies', async () => {
    const dependency = await controller.createDependency('project_seed_1', 'user_pm_1', {
      predecessorTaskId: 'task_a',
      successorTaskId: 'task_d',
      type: 'FS',
      lagDays: 0,
    });

    expect(dependency.predecessorTaskId).toBe('task_a');
  });

  it('updates lag days and reschedules impacted successor tasks later when needed', async () => {
    const updated = await controller.updateDependency('dep_2', 'user_pm_1', {
      predecessorTaskId: 'task_d',
      successorTaskId: 'task_e',
      type: 'FS',
      lagDays: 25,
    });

    const successor = await tasksService.findById('task_e');

    expect(updated.lagDays).toBe(25);
    expect(successor.startDate).toBe('2026-04-27T00:00:00.000Z');
    expect(successor.endDate).toBe('2026-04-27T00:00:00.000Z');
  });

  it('blocks project members from creating dependencies without gantt edit permission', async () => {
    await expect(
      controller.createDependency('project_seed_1', 'user_leo_1', {
        predecessorTaskId: 'task_a',
        successorTaskId: 'task_d',
        type: 'FS',
        lagDays: 0,
      }),
    ).rejects.toThrow('Missing required project permission');
  });
});

