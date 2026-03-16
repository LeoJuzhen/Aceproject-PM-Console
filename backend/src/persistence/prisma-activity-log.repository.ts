import { Prisma } from '@prisma/client';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateActivityLogDto } from '../activity-logs/create-activity-log.dto';
import { ActivityLogRecord } from '../activity-logs/activity-log.types';
import { mapPrismaActivityLogToRecord } from './prisma-activity-log.mapper';
import { ActivityLogRepository } from './activity-log.repository';

@Injectable()
export class PrismaActivityLogRepository extends ActivityLogRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async listByProject(projectId: string): Promise<ActivityLogRecord[]> {
    const logs = await this.prisma.taskActivityLog.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    });

    return logs.map((log: any) =>
      mapPrismaActivityLogToRecord({
        ...log,
        payload: (log.payload as Record<string, unknown> | null) ?? null,
      }),
    );
  }

  async create(dto: CreateActivityLogDto): Promise<ActivityLogRecord> {
    const created = await this.prisma.taskActivityLog.create({
      data: {
        projectId: dto.projectId,
        taskId: dto.taskId ?? null,
        actorId: dto.actorId,
        action: dto.action,
        ...(dto.payload !== undefined ? { payload: dto.payload as Prisma.InputJsonValue } : {}),
      },
    });

    return mapPrismaActivityLogToRecord({
      ...created,
      payload: (created.payload as Record<string, unknown> | null) ?? null,
    });
  }
}
