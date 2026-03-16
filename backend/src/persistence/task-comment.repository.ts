import { TaskCommentRecord } from '../task-comments/task-comment.types';
import { CreateTaskCommentDto } from '../task-comments/dto/create-task-comment.dto';

export abstract class TaskCommentRepository {
  abstract listByTask(projectId: string, taskId: string): Promise<TaskCommentRecord[]>;
  abstract create(projectId: string, taskId: string, authorId: string, dto: CreateTaskCommentDto): Promise<TaskCommentRecord>;
}
