import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { PersistenceModule } from './persistence/persistence.module';
import { ProjectMembersModule } from './project-members/project-members.module';
import { ProjectsModule } from './projects/projects.module';
import { TasksModule } from './tasks/tasks.module';
import { WbsModule } from './wbs/wbs.module';
import { MilestonesModule } from './milestones/milestones.module';
import { DependenciesModule } from './dependencies/dependencies.module';
import { ProjectCalendarsModule } from './project-calendars/project-calendars.module';
import { GanttModule } from './gantt/gantt.module';
import { ProjectSettingsModule } from './project-settings/project-settings.module';
import { ResourcesModule } from './resources/resources.module';
import { ReportsModule } from './reports/reports.module';
import { ActivityLogsModule } from './activity-logs/activity-logs.module';
import { TaskCommentsModule } from './task-comments/task-comments.module';

@Module({
  imports: [
    PersistenceModule,
    UsersModule,
    AuthModule,
    ProjectMembersModule,
    ProjectsModule,
    TasksModule,
    WbsModule,
    MilestonesModule,
    DependenciesModule,
    ProjectCalendarsModule,
    GanttModule,
    ProjectSettingsModule,
    ResourcesModule,
    ReportsModule,
    ActivityLogsModule,
    TaskCommentsModule,
  ],
})
export class AppModule {}
