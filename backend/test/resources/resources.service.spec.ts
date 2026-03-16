import { ProjectCalendarsService } from '../../src/project-calendars/project-calendars.service';
import { ProjectMembersService } from '../../src/project-members/project-members.service';
import { ProjectsService } from '../../src/projects/projects.service';
import { ResourcesService } from '../../src/resources/resources.service';
import { InMemoryTaskRepository } from '../../src/persistence/in-memory-task.repository';
import { TasksService } from '../../src/tasks/tasks.service';
import { UsersService } from '../../src/users/users.service';

describe('ResourcesService', () => {
  const taskRepository = new InMemoryTaskRepository();
  const tasksService = new TasksService(taskRepository);
  const usersService = new UsersService();
  const projectMembersService = new ProjectMembersService(usersService);
  const projectsService = new ProjectsService(projectMembersService);
  const calendarsService = new ProjectCalendarsService();
  const service = new ResourcesService(tasksService, projectsService, calendarsService);

  it('aggregates assigned work by user and week', async () => {
    await tasksService.create('project_seed_1', { name: 'Task 1', durationDays: 2 }, 0, 0);
    const result = await service.getWeeklyLoad('project_seed_1');
    expect(result[0].assignedHours).toBeGreaterThan(0);
  });

  it('surfaces overload based on calendar capacity', async () => {
    await tasksService.create('project_seed_1', { name: 'Task 2', durationDays: 10 }, 0, 1);
    const result = await service.getWeeklyLoad('project_seed_1');
    expect(result[0].overloaded).toBe(true);
  });

  it('ignores archived projects', async () => {
    const archived = projectsService.createProject('user_admin_1', {
      name: 'Archived Project',
      code: 'ARCHIVE',
      description: 'Archived',
    });
    archived.archivedAt = new Date().toISOString();

    const result = await service.getWeeklyLoad(archived.id);
    expect(result).toHaveLength(0);
  });
});

