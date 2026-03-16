import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateDependencyDto } from '../dependencies/dto/create-dependency.dto';
import { UpdateDependencyDto } from '../dependencies/dto/update-dependency.dto';
import { TaskDependencyRecord } from '../dependencies/dependency.types';
import { mapPrismaDependencyToRecord } from './prisma-dependency.mapper';
import { DependencyRepository } from './dependency.repository';

@Injectable()
export class PrismaDependencyRepository extends DependencyRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async listByProject(projectId: string): Promise<TaskDependencyRecord[]> {
    const dependencies = await this.prisma.taskDependency.findMany({
      where: {
        predecessorTask: { projectId },
        successorTask: { projectId },
      },
      orderBy: { predecessorTaskId: 'asc' },
    });

    return dependencies.map((dependency: any) => mapPrismaDependencyToRecord(dependency, projectId));
  }

  async create(projectId: string, dto: CreateDependencyDto): Promise<TaskDependencyRecord> {
    const created = await this.prisma.taskDependency.create({ data: dto });
    return mapPrismaDependencyToRecord(created as any, projectId);
  }

  async update(dependencyId: string, dto: UpdateDependencyDto): Promise<TaskDependencyRecord | undefined> {
    const existing = await this.prisma.taskDependency.findUnique({ where: { id: dependencyId } });
    if (!existing) {
      return undefined;
    }

    const projectId = (await this.prisma.task.findUnique({ where: { id: existing.predecessorTaskId } }))?.projectId ?? '';
    const updated = await this.prisma.taskDependency.update({
      where: { id: dependencyId },
      data: {
        predecessorTaskId: dto.predecessorTaskId,
        successorTaskId: dto.successorTaskId,
        type: dto.type,
        lagDays: dto.lagDays,
      },
    });

    return mapPrismaDependencyToRecord(updated as any, projectId);
  }

  async remove(dependencyId: string): Promise<TaskDependencyRecord | undefined> {
    const existing = await this.prisma.taskDependency.findUnique({ where: { id: dependencyId } });
    if (!existing) {
      return undefined;
    }

    const projectId = (await this.prisma.task.findUnique({ where: { id: existing.predecessorTaskId } }))?.projectId ?? '';
    const deleted = await this.prisma.taskDependency.delete({ where: { id: dependencyId } });
    return mapPrismaDependencyToRecord(deleted as any, projectId);
  }

  async listAll(): Promise<TaskDependencyRecord[]> {
    const dependencies = await this.prisma.taskDependency.findMany({
      include: { predecessorTask: { select: { projectId: true } } },
    });
    return dependencies.map((dependency: any) =>
      mapPrismaDependencyToRecord(dependency, dependency.predecessorTask.projectId),
    );
  }
}
