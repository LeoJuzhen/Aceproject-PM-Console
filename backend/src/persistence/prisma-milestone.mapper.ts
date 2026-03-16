import { MilestoneRecord } from '../milestones/milestone.types';

type PrismaMilestoneShape = {
  id: string;
  projectId: string;
  name: string;
  dueDate: Date | null;
  completedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

export function mapPrismaMilestoneToRecord(milestone: PrismaMilestoneShape): MilestoneRecord {
  return {
    id: milestone.id,
    projectId: milestone.projectId,
    name: milestone.name,
    dueDate: milestone.dueDate?.toISOString() ?? null,
    completedAt: milestone.completedAt?.toISOString() ?? null,
    createdAt: milestone.createdAt.toISOString(),
    updatedAt: milestone.updatedAt.toISOString(),
  };
}
