import { Global, Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { TaskRepository } from './task.repository';
import { DependencyRepository } from './dependency.repository';
import { MilestoneRepository } from './milestone.repository';
import { ActivityLogRepository } from './activity-log.repository';
import { TaskCommentRepository } from './task-comment.repository';
import { inMemoryPersistenceProviders } from './in-memory-persistence.providers';
import { prismaPersistenceProviders } from './prisma-persistence.providers';
import { isPrismaPersistenceEnabled } from './persistence-driver';

const prismaEnabled = isPrismaPersistenceEnabled();
const activePersistenceProviders = prismaEnabled ? prismaPersistenceProviders : inMemoryPersistenceProviders;
const activeImports = prismaEnabled ? [DatabaseModule] : [];

@Global()
@Module({
  imports: activeImports,
  providers: [...activePersistenceProviders],
  exports: [TaskRepository, DependencyRepository, MilestoneRepository, ActivityLogRepository, TaskCommentRepository],
})
export class PersistenceModule {}
