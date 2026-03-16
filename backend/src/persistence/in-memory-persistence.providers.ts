import { Provider } from '@nestjs/common';
import { TaskRepository } from './task.repository';
import { DependencyRepository } from './dependency.repository';
import { MilestoneRepository } from './milestone.repository';
import { ActivityLogRepository } from './activity-log.repository';
import { TaskCommentRepository } from './task-comment.repository';
import { InMemoryTaskRepository } from './in-memory-task.repository';
import { InMemoryDependencyRepository } from './in-memory-dependency.repository';
import { InMemoryMilestoneRepository } from './in-memory-milestone.repository';
import { InMemoryActivityLogRepository } from './in-memory-activity-log.repository';
import { InMemoryTaskCommentRepository } from './in-memory-task-comment.repository';

export const inMemoryPersistenceProviders: Provider[] = [
  InMemoryTaskRepository,
  InMemoryDependencyRepository,
  InMemoryMilestoneRepository,
  InMemoryActivityLogRepository,
  InMemoryTaskCommentRepository,
  { provide: TaskRepository, useExisting: InMemoryTaskRepository },
  { provide: DependencyRepository, useExisting: InMemoryDependencyRepository },
  { provide: MilestoneRepository, useExisting: InMemoryMilestoneRepository },
  { provide: ActivityLogRepository, useExisting: InMemoryActivityLogRepository },
  { provide: TaskCommentRepository, useExisting: InMemoryTaskCommentRepository },
];
