import { Inject, Injectable } from '@nestjs/common';
import { TaskCommentRepository } from '../persistence/task-comment.repository';
import { CreateTaskCommentDto } from './dto/create-task-comment.dto';

@Injectable()
export class TaskCommentsService {
  constructor(@Inject(TaskCommentRepository) private readonly taskCommentRepository: TaskCommentRepository) {}

  async listByTask(projectId: string, taskId: string) {
    return this.taskCommentRepository.listByTask(projectId, taskId);
  }

  async create(projectId: string, taskId: string, authorId: string, dto: CreateTaskCommentDto) {
    return this.taskCommentRepository.create(projectId, taskId, authorId, dto);
  }
}
