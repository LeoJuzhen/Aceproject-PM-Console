import { Module } from '@nestjs/common';
import { ProjectCalendarsModule } from '../project-calendars/project-calendars.module';
import { ProjectsModule } from '../projects/projects.module';
import { TasksModule } from '../tasks/tasks.module';
import { ResourcesController } from './resources.controller';
import { ResourcesService } from './resources.service';

@Module({
  imports: [TasksModule, ProjectsModule, ProjectCalendarsModule],
  controllers: [ResourcesController],
  providers: [ResourcesService],
  exports: [ResourcesService],
})
export class ResourcesModule {}
