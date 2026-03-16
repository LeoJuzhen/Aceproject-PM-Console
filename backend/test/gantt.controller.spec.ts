import { InMemoryDependencyRepository } from '../src/persistence/in-memory-dependency.repository';
import { InMemoryTaskRepository } from '../src/persistence/in-memory-task.repository';
import { DependenciesService } from '../src/dependencies/dependencies.service';
import { GanttController } from '../src/gantt/gantt.controller';
import { ProjectCalendarsService } from '../src/project-calendars/project-calendars.service';
import { ProjectMembersService } from '../src/project-members/project-members.service';
import { AutoSchedulingService } from '../src/scheduling/auto-scheduling.service';
import { BusinessCalendarService } from '../src/scheduling/business-calendar.service';
import { DependencyValidatorService } from '../src/scheduling/dependency-validator.service';
import { ManualSchedulingService } from '../src/scheduling/manual-scheduling.service';
import { TasksService } from '../src/tasks/tasks.service';
import { TaskRollupService } from '../src/tasks/task-rollup.service';
import { UsersService } from '../src/users/users.service';

function createController() {
  const usersService = new UsersService();
  const projectMembersService = new ProjectMembersService(usersService);
  const taskRepository = new InMemoryTaskRepository();
  const tasksService = new TasksService(taskRepository);
  const dependencyRepository = new InMemoryDependencyRepository();
  const dependencyValidatorService = new DependencyValidatorService(tasksService);
  const dependenciesService = new DependenciesService(dependencyValidatorService, dependencyRepository);
  const projectCalendarsService = new ProjectCalendarsService();
  const businessCalendarService = new BusinessCalendarService();
  const taskRollupService = new TaskRollupService();
  const autoSchedulingService = new AutoSchedulingService(
    tasksService,
    dependenciesService,
    projectCalendarsService,
    businessCalendarService,
    taskRollupService,
  );
  const manualSchedulingService = new ManualSchedulingService(tasksService, dependenciesService, autoSchedulingService);
  const controller = new GanttController(tasksService, dependenciesService, manualSchedulingService, projectMembersService);
  const outsider = usersService.createUser('user_admin_1', {
    username: 'gantt.outsider',
    email: 'gantt.outsider@company.com',
    name: 'Gantt Outsider',
    password: 'Password123!',
    systemRole: 'EMPLOYEE',
  });

  return { controller, outsider };
}

describe('GanttController', () => {
  it('allows project members to read gantt data', async () => {
    const { controller } = createController();

    await expect(controller.getGanttData('project_seed_1', 'user_leo_1')).resolves.toHaveProperty('tasks');
  });

  it('rejects unassigned employees from reading gantt data', async () => {
    const { controller, outsider } = createController();

    await expect(controller.getGanttData('project_seed_1', outsider.id)).rejects.toThrow('Missing required project permission');
  });

  it('allows system-level project managers to update task dates', async () => {
    const { controller } = createController();

    const result = await controller.updateTaskDates('task_b', 'user_pm_1', {
      startDate: '2026-03-11T00:00:00.000Z',
      endDate: '2026-03-16T00:00:00.000Z',
    });

    expect(result.task.startDate).toBe('2026-03-11T00:00:00.000Z');
    expect(result.task.endDate).toBe('2026-03-16T00:00:00.000Z');
  });

  it('blocks read-only task-date edits for project members without gantt edit permission', async () => {
    const { controller } = createController();

    await expect(
      controller.updateTaskDates('task_a', 'user_leo_1', {
        startDate: '2026-03-11T00:00:00.000Z',
      }),
    ).rejects.toThrow('Missing required project permission');
  });
});
