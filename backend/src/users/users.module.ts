import { Module, forwardRef } from '@nestjs/common';
import { ProjectMembersModule } from '../project-members/project-members.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [forwardRef(() => ProjectMembersModule)],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
