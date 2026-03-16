import { UsersService } from '../../src/users/users.service';
import { ProjectMembersService } from '../../src/project-members/project-members.service';
import { InMemoryTaskRepository } from '../../src/persistence/in-memory-task.repository';
import { TasksService } from '../../src/tasks/tasks.service';
import { WbsService } from '../../src/wbs/wbs.service';

function createServices() {
  const usersService = new UsersService();
  const projectMembersService = new ProjectMembersService(usersService);
  const taskRepository = new InMemoryTaskRepository();
  const tasksService = new TasksService(taskRepository);
  const wbsService = new WbsService(tasksService, projectMembersService);
  const outsider = usersService.createUser('user_admin_1', {
    username: 'outsider',
    email: 'outsider@company.com',
    name: 'Outsider',
    password: 'Password123!',
    systemRole: 'EMPLOYEE',
  });

  return { usersService, projectMembersService, tasksService, wbsService, outsider };
}

describe('WbsService', () => {
  it('allows project managers to create a root task', async () => {
    const { wbsService } = createServices();

    const task = await wbsService.createTask('project_seed_1', 'user_emma_1', {
      name: 'Root Task',
      type: 'SUMMARY',
    });

    expect(task.depth).toBe(0);
    expect(task.sortOrder).toBe(3);
  });

  it('allows project members to read the tree but not edit it', async () => {
    const { wbsService } = createServices();

    await wbsService.createTask('project_seed_1', 'user_emma_1', {
      name: 'Readable Task',
      type: 'SUMMARY',
    });

    await expect(wbsService.getTree('project_seed_1', 'user_leo_1')).resolves.toEqual(expect.any(Array));
    await expect(
      wbsService.createTask('project_seed_1', 'user_leo_1', {
        name: 'Blocked Task',
        type: 'STANDARD',
      }),
    ).rejects.toThrow('Missing required project permission');
  });

  it('rejects unassigned employees from reading project WBS', async () => {
    const { wbsService, outsider } = createServices();

    await expect(wbsService.getTree('project_seed_1', outsider.id)).rejects.toThrow('Missing required project permission');
  });

  it('creates a child task with derived depth', async () => {
    const { wbsService } = createServices();

    const parent = await wbsService.createTask('project_seed_1', 'user_emma_1', {
      name: 'Parent Task',
      type: 'SUMMARY',
    });
    const child = await wbsService.createTask('project_seed_1', 'user_emma_1', {
      name: 'Child Task',
      parentTaskId: parent.id,
    });

    expect(child.depth).toBe(parent.depth + 1);
    expect(child.parentTaskId).toBe(parent.id);
  });
});

