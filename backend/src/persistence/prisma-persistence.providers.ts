import { Provider } from '@nestjs/common';
import { TaskRepository } from './task.repository';
import { DependencyRepository } from './dependency.repository';
import { MilestoneRepository } from './milestone.repository';
import { ActivityLogRepository } from './activity-log.repository';
import { TaskCommentRepository } from './task-comment.repository';
import { PrismaTaskRepository } from './prisma-task.repository';
import { PrismaDependencyRepository } from './prisma-dependency.repository';
import { PrismaMilestoneRepository } from './prisma-milestone.repository';
import { PrismaActivityLogRepository } from './prisma-activity-log.repository';
import { PrismaTaskCommentRepository } from './prisma-task-comment.repository';

export const prismaPersistenceProviders: Provider[] = [
  PrismaTaskRepository,
  PrismaDependencyRepository,
  PrismaMilestoneRepository,
  PrismaActivityLogRepository,
  PrismaTaskCommentRepository,
  { provide: TaskRepository, useExisting: PrismaTaskRepository },
  { provide: DependencyRepository, useExisting: PrismaDependencyRepository },
  { provide: MilestoneRepository, useExisting: PrismaMilestoneRepository },
  { provide: ActivityLogRepository, useExisting: PrismaActivityLogRepository },
  { provide: TaskCommentRepository, useExisting: PrismaTaskCommentRepository },
];
