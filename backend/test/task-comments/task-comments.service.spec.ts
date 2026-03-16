import { TaskCommentsService } from '../../src/task-comments/task-comments.service';
import { InMemoryTaskCommentRepository } from '../../src/persistence/in-memory-task-comment.repository';

describe('TaskCommentsService', () => {
  const repository = new InMemoryTaskCommentRepository();
  const service = new TaskCommentsService(repository);

  it('lists seeded comments for a task', async () => {
    const comments = await service.listByTask('project_seed_1', 'task_d');
    expect(comments.length).toBeGreaterThan(0);
  });

  it('creates a new task comment', async () => {
    const created = await service.create('project_seed_1', 'task_d', 'user_admin_1', {
      content: '请补充今天的测试结果。',
    });
    expect(created.taskId).toBe('task_d');
    expect(created.content).toContain('测试结果');
  });
});
