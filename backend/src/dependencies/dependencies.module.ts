import { Module, forwardRef } from '@nestjs/common';
import { ProjectSettingsModule } from '../project-settings/project-settings.module';
import { ProjectMembersModule } from '../project-members/project-members.module';
import { TasksModule } from '../tasks/tasks.module';
import { DependenciesController } from './dependencies.controller';
import { DependenciesService } from './dependencies.service';
import { DependencyValidatorService } from '../scheduling/dependency-validator.service';

@Module({
  imports: [TasksModule, ProjectMembersModule, forwardRef(() => ProjectSettingsModule)],
  controllers: [DependenciesController],
  providers: [DependenciesService, DependencyValidatorService],
  exports: [DependenciesService, DependencyValidatorService],
})
export class DependenciesModule {}
