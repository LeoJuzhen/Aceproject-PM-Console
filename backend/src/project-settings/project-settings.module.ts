import { Module, forwardRef } from '@nestjs/common';
import { DependenciesModule } from '../dependencies/dependencies.module';
import { ProjectCalendarsModule } from '../project-calendars/project-calendars.module';
import { ProjectMembersModule } from '../project-members/project-members.module';
import { TasksModule } from '../tasks/tasks.module';
import { BusinessCalendarService } from '../scheduling/business-calendar.service';
import { SchedulingController } from '../scheduling/scheduling.controller';
import { AutoSchedulingService } from '../scheduling/auto-scheduling.service';
import { ProjectSettingsController } from './project-settings.controller';
import { ProjectSettingsService } from './project-settings.service';

@Module({
  imports: [TasksModule, forwardRef(() => DependenciesModule), ProjectCalendarsModule, ProjectMembersModule],
  controllers: [ProjectSettingsController, SchedulingController],
  providers: [ProjectSettingsService, AutoSchedulingService, BusinessCalendarService],
  exports: [ProjectSettingsService, AutoSchedulingService],
})
export class ProjectSettingsModule {}
