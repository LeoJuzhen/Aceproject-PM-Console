import { Module } from '@nestjs/common';
import { DependenciesModule } from '../dependencies/dependencies.module';
import { ProjectsModule } from '../projects/projects.module';
import { ResourcesModule } from '../resources/resources.module';
import { TasksModule } from '../tasks/tasks.module';
import { CriticalPathService } from '../scheduling/critical-path.service';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';

@Module({
  imports: [ProjectsModule, TasksModule, ResourcesModule, DependenciesModule],
  controllers: [ReportsController],
  providers: [ReportsService, CriticalPathService],
  exports: [ReportsService, CriticalPathService],
})
export class ReportsModule {}
