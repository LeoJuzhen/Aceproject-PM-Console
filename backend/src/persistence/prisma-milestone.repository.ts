import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateMilestoneDto } from '../milestones/create-milestone.dto';
import { MilestoneRecord } from '../milestones/milestone.types';
import { mapPrismaMilestoneToRecord } from './prisma-milestone.mapper';
import { MilestoneRepository } from './milestone.repository';

@Injectable()
export class PrismaMilestoneRepository extends MilestoneRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async listByProject(projectId: string): Promise<MilestoneRecord[]> {
    const milestones = await this.prisma.milestone.findMany({
      where: { projectId },
      orderBy: { dueDate: 'asc' },
    });

    return milestones.map(mapPrismaMilestoneToRecord);
  }

  async create(projectId: string, dto: CreateMilestoneDto): Promise<MilestoneRecord> {
    const created = await this.prisma.milestone.create({
      data: {
        projectId,
        name: dto.name,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
      },
    });

    return mapPrismaMilestoneToRecord(created);
  }
}
