import { Module, forwardRef } from '@nestjs/common';
import { PersistenceModule } from '../persistence/persistence.module';
import { ProjectMembersModule } from '../project-members/project-members.module';
import { WbsModule } from '../wbs/wbs.module';
import { TasksController } from './tasks.controller';
import { TaskRollupService } from './task-rollup.service';
import { TasksService } from './tasks.service';

@Module({
  imports: [PersistenceModule, ProjectMembersModule, forwardRef(() => WbsModule)],
  controllers: [TasksController],
  providers: [TasksService, TaskRollupService],
  exports: [TasksService, TaskRollupService],
})
export class TasksModule {}
