import { Body, Controller, Delete, Get, Headers, Param, Patch, Post, UnauthorizedException } from '@nestjs/common';
import { ProjectMembersService } from '../project-members/project-members.service';
import { CreateUserDto } from './create-user.dto';
import { UpdatePasswordDto } from './update-password.dto';
import { UpdateProfileDto } from './update-profile.dto';
import { UpdateUserDto } from './update-user.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly projectMembersService: ProjectMembersService,
  ) {}

  @Get()
  listUsers(@Headers('x-user-id') userId: string | undefined) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.usersService.listUsers(userId);
  }

  @Get('me')
  getProfile(@Headers('x-user-id') userId: string | undefined) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.usersService.getProfile(userId);
  }

  @Post()
  createUser(@Headers('x-user-id') userId: string | undefined, @Body() dto: CreateUserDto) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.usersService.createUser(userId, dto);
  }

  @Patch('me')
  updateProfile(@Headers('x-user-id') userId: string | undefined, @Body() dto: UpdateProfileDto) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.usersService.updateProfile(userId, dto);
  }

  @Patch('me/password')
  updatePassword(@Headers('x-user-id') userId: string | undefined, @Body() dto: UpdatePasswordDto) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.usersService.updatePassword(userId, dto.currentPassword, dto.newPassword);
  }

  @Patch(':userId')
  updateUser(
    @Headers('x-user-id') actorUserId: string | undefined,
    @Param('userId') userId: string,
    @Body() dto: UpdateUserDto,
  ) {
    if (!actorUserId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.usersService.updateUser(actorUserId, userId, dto);
  }

  @Patch(':userId/toggle-status')
  toggleUserStatus(
    @Headers('x-user-id') actorUserId: string | undefined,
    @Param('userId') userId: string,
  ) {
    if (!actorUserId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.usersService.toggleUserStatus(actorUserId, userId);
  }

  @Delete(':userId')
  deleteUser(
    @Headers('x-user-id') actorUserId: string | undefined,
    @Param('userId') userId: string,
  ) {
    if (!actorUserId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    const deleted = this.usersService.deleteUser(actorUserId, userId);
    this.projectMembersService.removeMembershipsForUser(userId);
    return deleted;
  }
}
