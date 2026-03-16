import { Injectable } from '@nestjs/common';
import { createId } from '../common/create-id';
import { CreateTaskCommentDto } from '../task-comments/dto/create-task-comment.dto';
import { TaskCommentRecord } from '../task-comments/task-comment.types';
import { TaskCommentRepository } from './task-comment.repository';

@Injectable()
export class InMemoryTaskCommentRepository extends TaskCommentRepository {
  private readonly comments: TaskCommentRecord[] = [
    {
      id: 'comment_1',
      projectId: 'project_seed_1',
      taskId: 'task_d',
      authorId: 'user_admin_1',
      content: '开发冲刺开始后请每天更新进度。',
      createdAt: '2026-03-10T10:30:00.000Z',
      updatedAt: '2026-03-10T10:30:00.000Z',
    },
    {
      id: 'comment_2',
      projectId: 'project_seed_1',
      taskId: 'task_c',
      authorId: 'user_emma_1',
      content: '技术方案评审通过后同步更新里程碑。',
      createdAt: '2026-03-10T11:00:00.000Z',
      updatedAt: '2026-03-10T11:00:00.000Z',
    },
  ];

  async listByTask(projectId: string, taskId: string): Promise<TaskCommentRecord[]> {
    return this.comments
      .filter((comment) => comment.projectId === projectId && comment.taskId === taskId)
      .sort((left, right) => left.createdAt.localeCompare(right.createdAt));
  }

  async create(projectId: string, taskId: string, authorId: string, dto: CreateTaskCommentDto): Promise<TaskCommentRecord> {
    const created: TaskCommentRecord = {
      id: createId('comment'),
      projectId,
      taskId,
      authorId,
      content: dto.content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.comments.push(created);
    return created;
  }
}
