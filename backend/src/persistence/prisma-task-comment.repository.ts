import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateTaskCommentDto } from '../task-comments/dto/create-task-comment.dto';
import { TaskCommentRecord } from '../task-comments/task-comment.types';
import { mapPrismaTaskCommentToRecord } from './prisma-task-comment.mapper';
import { TaskCommentRepository } from './task-comment.repository';

@Injectable()
export class PrismaTaskCommentRepository extends TaskCommentRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async listByTask(projectId: string, taskId: string): Promise<TaskCommentRecord[]> {
    const comments = await this.prisma.taskComment.findMany({
      where: { projectId, taskId },
      orderBy: { createdAt: 'asc' },
    });
    return comments.map(mapPrismaTaskCommentToRecord);
  }

  async create(projectId: string, taskId: string, authorId: string, dto: CreateTaskCommentDto): Promise<TaskCommentRecord> {
    const created = await this.prisma.taskComment.create({
      data: {
        projectId,
        taskId,
        authorId,
        content: dto.content,
      },
    });
    return mapPrismaTaskCommentToRecord(created);
  }
}
