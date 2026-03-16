import { Injectable } from '@nestjs/common';
import { createId } from '../common/create-id';
import { MilestoneRepository } from './milestone.repository';
import { MilestoneRecord } from '../milestones/milestone.types';
import { CreateMilestoneDto } from '../milestones/create-milestone.dto';

@Injectable()
export class InMemoryMilestoneRepository extends MilestoneRepository {
  private readonly milestones: MilestoneRecord[] = [
    { id: 'milestone_1', projectId: 'project_seed_1', name: '需求冻结', dueDate: '2026-03-20T00:00:00.000Z', completedAt: '2026-03-19T00:00:00.000Z', createdAt: '2026-03-10T00:00:00.000Z', updatedAt: '2026-03-19T00:00:00.000Z' },
    { id: 'milestone_2', projectId: 'project_seed_1', name: '开发完成', dueDate: '2026-04-10T00:00:00.000Z', completedAt: null, createdAt: '2026-03-10T00:00:00.000Z', updatedAt: '2026-03-10T00:00:00.000Z' },
    { id: 'milestone_3', projectId: 'project_seed_1', name: 'UAT 验收', dueDate: '2026-04-20T00:00:00.000Z', completedAt: null, createdAt: '2026-03-10T00:00:00.000Z', updatedAt: '2026-03-10T00:00:00.000Z' },
  ];

  async listByProject(projectId: string): Promise<MilestoneRecord[]> {
    return this.milestones.filter((milestone) => milestone.projectId === projectId);
  }

  async create(projectId: string, dto: CreateMilestoneDto): Promise<MilestoneRecord> {
    const milestone: MilestoneRecord = {
      id: createId('milestone'), projectId, name: dto.name, dueDate: dto.dueDate ?? null, completedAt: null,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    this.milestones.push(milestone);
    return milestone;
  }
}
