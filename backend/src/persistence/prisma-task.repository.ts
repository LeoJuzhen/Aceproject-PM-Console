import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateTaskDto } from '../tasks/dto/create-task.dto';
import { TaskRecord } from '../tasks/task.types';
import { mapPrismaTaskToRecord, mapTaskRecordToPrismaUpdate } from './prisma-task.mapper';
import { TaskRepository } from './task.repository';

@Injectable()
export class PrismaTaskRepository extends TaskRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async create(projectId: string, dto: CreateTaskDto, depth: number, sortOrder: number): Promise<TaskRecord> {
    const created = await this.prisma.task.create({
      data: {
        projectId,
        parentTaskId: dto.parentTaskId ?? null,
        name: dto.name,
        description: dto.description ?? null,
        type: dto.type ?? 'STANDARD',
        priority: dto.priority ?? 'MEDIUM',
        durationDays: dto.durationDays ?? null,
        depth,
        sortOrder,
      },
    });

    return mapPrismaTaskToRecord(created);
  }

  async findById(taskId: string): Promise<TaskRecord | undefined> {
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    return task ? mapPrismaTaskToRecord(task) : undefined;
  }

  async listByProject(projectId: string): Promise<TaskRecord[]> {
    const tasks = await this.prisma.task.findMany({
      where: { projectId },
      orderBy: [{ sortOrder: 'asc' }, { depth: 'asc' }],
    });

    return tasks.map(mapPrismaTaskToRecord);
  }

  async save(task: TaskRecord): Promise<TaskRecord> {
    const updated = await this.prisma.task.update({
      where: { id: task.id },
      data: mapTaskRecordToPrismaUpdate(task),
    });

    return mapPrismaTaskToRecord(updated);
  }
}
