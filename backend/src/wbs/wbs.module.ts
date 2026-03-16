import { Module, forwardRef } from '@nestjs/common';
import { ProjectMembersModule } from '../project-members/project-members.module';
import { TasksModule } from '../tasks/tasks.module';
import { WbsController } from './wbs.controller';
import { WbsService } from './wbs.service';

@Module({
  imports: [forwardRef(() => TasksModule), ProjectMembersModule],
  controllers: [WbsController],
  providers: [WbsService],
  exports: [WbsService],
})
export class WbsModule {}
