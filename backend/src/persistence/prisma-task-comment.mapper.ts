import { PrismaService } from '../database/prisma.service';
import { TaskCommentRecord } from '../task-comments/task-comment.types';

type PrismaTaskCommentShape = {
  id: string;
  projectId: string;
  taskId: string;
  authorId: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
};

export function mapPrismaTaskCommentToRecord(comment: PrismaTaskCommentShape): TaskCommentRecord {
  return {
    id: comment.id,
    projectId: comment.projectId,
    taskId: comment.taskId,
    authorId: comment.authorId,
    content: comment.content,
    createdAt: comment.createdAt.toISOString(),
    updatedAt: comment.updatedAt.toISOString(),
  };
}
