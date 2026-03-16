import { Body, Controller, Delete, Get, Headers, Param, Patch, Post, UnauthorizedException } from '@nestjs/common';
import { ProjectMembersService } from './project-members.service';
import { AddProjectMemberDto } from './dto/add-project-member.dto';
import { UpdateProjectMemberDto } from './dto/update-project-member.dto';

@Controller('projects/:projectId/members')
export class ProjectMembersController {
  constructor(private readonly projectMembersService: ProjectMembersService) {}

  @Get()
  listMembers(@Headers('x-user-id') userId: string | undefined, @Param('projectId') projectId: string) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.projectMembersService.listByProject(projectId, userId);
  }

  @Post()
  addMember(
    @Headers('x-user-id') userId: string | undefined,
    @Param('projectId') projectId: string,
    @Body() dto: AddProjectMemberDto,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.projectMembersService.addMember(projectId, userId, dto);
  }

  @Patch(':userId')
  updateMemberRole(
    @Headers('x-user-id') userId: string | undefined,
    @Param('projectId') projectId: string,
    @Param('userId') memberUserId: string,
    @Body() dto: UpdateProjectMemberDto,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.projectMembersService.updateMemberRole(projectId, userId, memberUserId, dto.role);
  }

  @Delete(':userId')
  removeMember(
    @Headers('x-user-id') userId: string | undefined,
    @Param('projectId') projectId: string,
    @Param('userId') memberUserId: string,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.projectMembersService.removeMember(projectId, userId, memberUserId);
  }
}
