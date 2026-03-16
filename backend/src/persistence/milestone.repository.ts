import { MilestoneRecord } from '../milestones/milestone.types';
import { CreateMilestoneDto } from '../milestones/create-milestone.dto';

export abstract class MilestoneRepository {
  abstract listByProject(projectId: string): Promise<MilestoneRecord[]>;
  abstract create(projectId: string, dto: CreateMilestoneDto): Promise<MilestoneRecord>;
}
