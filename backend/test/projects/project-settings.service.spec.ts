import { DependenciesService } from '../../src/dependencies/dependencies.service';
import { InMemoryDependencyRepository } from '../../src/persistence/in-memory-dependency.repository';
import { InMemoryTaskRepository } from '../../src/persistence/in-memory-task.repository';
import { ProjectCalendarsService } from '../../src/project-calendars/project-calendars.service';
import { AutoSchedulingService } from '../../src/scheduling/auto-scheduling.service';
import { DependencyValidatorService } from '../../src/scheduling/dependency-validator.service';
import { BusinessCalendarService } from '../../src/scheduling/business-calendar.service';
import { ProjectSettingsService } from '../../src/project-settings/project-settings.service';
import { TaskRollupService } from '../../src/tasks/task-rollup.service';
import { TasksService } from '../../src/tasks/tasks.service';
import { UsersService } from '../../src/users/users.service';
import { ProjectMembersService } from '../../src/project-members/project-members.service';

function createServices() {
  const usersService = new UsersService();
  const projectMembersService = new ProjectMembersService(usersService);
  const taskRepository = new InMemoryTaskRepository();
  const tasksService = new TasksService(taskRepository);
  const dependencyValidator = new DependencyValidatorService(tasksService);
  const dependencyRepository = new InMemoryDependencyRepository();
  const dependenciesService = new DependenciesService(dependencyValidator, dependencyRepository);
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
  const service = new ProjectSettingsService(autoSchedulingService, projectMembersService);
  const outsider = usersService.createUser('user_admin_1', {
    username: 'settings.outsider',
    email: 'settings.outsider@company.com',
    name: 'Settings Outsider',
    password: 'Password123!',
    systemRole: 'EMPLOYEE',
  });

  return { service, outsider };
}

describe('ProjectSettingsService', () => {
  it('allows project members to read project settings', () => {
    const { service } = createServices();

    const result = service.getByProject('project_seed_1', 'user_leo_1');
    expect(result.projectId).toBe('project_seed_1');
  });

  it('blocks project-level project managers from updating project settings', async () => {
    const { service } = createServices();

    await expect(service.update('project_seed_1', 'user_emma_1', { scheduleMode: 'MANUAL' })).rejects.toThrow(
      'Missing required project permission',
    );
  });

  it('allows project administrators to update settings', async () => {
    const { service } = createServices();

    const result = await service.update('project_seed_1', 'user_admin_1', { scheduleMode: 'MANUAL' });
    expect(result.setting.scheduleMode).toBe('MANUAL');
  });

  it('allows a system-level project manager to update settings', async () => {
    const { service } = createServices();

    const result = await service.update('project_seed_1', 'user_pm_1', { scheduleMode: 'AUTOMATIC' });
    expect(result.setting.scheduleMode).toBe('AUTOMATIC');
  });

  it('rejects unassigned employees from reading settings', () => {
    const { service, outsider } = createServices();

    expect(() => service.getByProject('project_seed_1', outsider.id)).toThrow('Missing required project permission');
  });
});
