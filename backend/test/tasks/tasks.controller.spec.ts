import { InMemoryTaskRepository } from '../../src/persistence/in-memory-task.repository';
import { ProjectMembersService } from '../../src/project-members/project-members.service';
import { TasksController } from '../../src/tasks/tasks.controller';
import { TasksService } from '../../src/tasks/tasks.service';
import { UsersService } from '../../src/users/users.service';
import { WbsService } from '../../src/wbs/wbs.service';

describe('TasksController', () => {
  const usersService = new UsersService();
  const projectMembersService = new ProjectMembersService(usersService);
  const taskRepository = new InMemoryTaskRepository();
  const tasksService = new TasksService(taskRepository);
  const wbsService = new WbsService(tasksService, projectMembersService);
  const controller = new TasksController(tasksService, wbsService, projectMembersService);

  it('allows system-level project managers to update tasks from gantt flows', async () => {
    const updated = await controller.updateTask('task_a', 'user_pm_1', { name: 'Updated by PM' });
    expect(updated.name).toBe('Updated by PM');
  });

  it('blocks project members from task updates when they lack gantt edit permission', async () => {
    await expect(controller.updateTask('task_a', 'user_leo_1', { name: 'Blocked' })).rejects.toThrow(
      'Missing required project permission',
    );
  });
});
