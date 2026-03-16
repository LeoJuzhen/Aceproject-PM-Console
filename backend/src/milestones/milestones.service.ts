import { Inject, Injectable } from '@nestjs/common';
import { MilestoneRepository } from '../persistence/milestone.repository';
import { CreateMilestoneDto } from './create-milestone.dto';

@Injectable()
export class MilestonesService {
  constructor(@Inject(MilestoneRepository) private readonly milestoneRepository: MilestoneRepository) {}

  async create(projectId: string, dto: CreateMilestoneDto) {
    return this.milestoneRepository.create(projectId, dto);
  }

  async listByProject(projectId: string) {
    return this.milestoneRepository.listByProject(projectId);
  }
}
