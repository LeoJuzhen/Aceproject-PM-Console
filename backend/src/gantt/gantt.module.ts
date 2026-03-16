import { Module } from '@nestjs/common';
import { DependenciesModule } from '../dependencies/dependencies.module';
import { ProjectMembersModule } from '../project-members/project-members.module';
import { ProjectSettingsModule } from '../project-settings/project-settings.module';
import { TasksModule } from '../tasks/tasks.module';
import { GanttController } from './gantt.controller';
import { ManualSchedulingService } from '../scheduling/manual-scheduling.service';

@Module({
  imports: [TasksModule, DependenciesModule, ProjectMembersModule, ProjectSettingsModule],
  controllers: [GanttController],
  providers: [ManualSchedulingService],
  exports: [ManualSchedulingService],
})
export class GanttModule {}
