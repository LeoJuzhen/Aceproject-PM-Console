import { Module } from '@nestjs/common';
import { ProjectMembersModule } from '../project-members/project-members.module';
import { ProjectScopeGuard } from '../common/guards/project-scope.guard';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';

@Module({
  imports: [ProjectMembersModule],
  controllers: [ProjectsController],
  providers: [ProjectsService, ProjectScopeGuard],
  exports: [ProjectsService],
})
export class ProjectsModule {}
