import { Injectable, NotFoundException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { assertSystemPermission } from '../auth/authorization.helpers';
import { PermissionsService } from '../auth/permissions.service';
import { SystemRole } from '../projects/project.types';

export type AppUser = {
  id: string;
  username: string;
  email: string;
  name: string;
  passwordHash: string;
  systemRole: SystemRole;
  isActive: boolean;
  deletedAt: string | null;
};

export type CreateAppUserInput = {
  username: string;
  email: string;
  name: string;
  password: string;
  systemRole: SystemRole;
};

export type UpdateAppUserInput = {
  username?: string;
  email?: string;
  name?: string;
  systemRole?: SystemRole;
  isActive?: boolean;
};

@Injectable()
export class UsersService {
  private readonly permissionsService = new PermissionsService();

  private readonly users: AppUser[] = [
    {
      id: 'user_admin_1',
      username: 'leo',
      email: 'admin@company.com',
      name: 'Leo',
      passwordHash: 'Password123!',
      systemRole: 'SYSTEM_ADMIN',
      isActive: true,
      deletedAt: null,
    },
    {
      id: 'user_pm_1',
      username: 'project.pm',
      email: 'pm@company.com',
      name: 'Project Manager',
      passwordHash: 'Password123!',
      systemRole: 'PROJECT_MANAGER',
      isActive: true,
      deletedAt: null,
    },
    {
      id: 'user_emma_1',
      username: 'emma',
      email: 'emma@company.com',
      name: 'Emma',
      passwordHash: 'Password123!',
      systemRole: 'EMPLOYEE',
      isActive: true,
      deletedAt: null,
    },
    {
      id: 'user_leo_1',
      username: 'leo.member',
      email: 'leo@company.com',
      name: 'Leo Member',
      passwordHash: 'Password123!',
      systemRole: 'EMPLOYEE',
      isActive: true,
      deletedAt: null,
    },
  ];

  private sanitize(user: AppUser): Omit<AppUser, 'passwordHash'> {
    const { passwordHash, ...sanitized } = user;
    return sanitized;
  }

  private getRequiredUser(userId: string): AppUser {
    const user = this.users.find((item) => item.id === userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  private getActiveUser(userId: string): AppUser {
    const user = this.users.find((item) => item.id === userId && !item.deletedAt);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  private getSystemPermissionsForActor(userId: string) {
    const actor = this.getRequiredUser(userId);
    return this.permissionsService.getSystemPermissions(actor.systemRole);
  }

  findPublicById(userId: string) {
    const user = this.users.find((item) => item.id === userId);
    if (!user) {
      return undefined;
    }

    if (user.deletedAt) {
      return {
        id: user.id,
        username: 'deleted-user',
        email: '-',
        name: '已删除用户',
        systemRole: 'EMPLOYEE' as const,
        isActive: false,
        deletedAt: user.deletedAt,
      };
    }

    return this.sanitize(user);
  }

  listUsers(actorUserId: string): Array<Omit<AppUser, 'passwordHash'>> {
    const permissions = this.getSystemPermissionsForActor(actorUserId);
    assertSystemPermission(this.permissionsService.hasSystemPermission(permissions, 'users.read.all'));
    return this.users.filter((user) => !user.deletedAt).map((user) => this.sanitize(user));
  }

  createUser(actorUserId: string, input: CreateAppUserInput): Omit<AppUser, 'passwordHash'> {
    const permissions = this.getSystemPermissionsForActor(actorUserId);
    assertSystemPermission(this.permissionsService.hasSystemPermission(permissions, 'users.create'));

    if (input.systemRole !== 'EMPLOYEE') {
      assertSystemPermission(this.permissionsService.hasSystemPermission(permissions, 'users.manage.system-role'));
    }

    const created: AppUser = {
      id: `user_${Date.now()}`,
      username: input.username,
      email: input.email,
      name: input.name,
      passwordHash: input.password,
      systemRole: input.systemRole,
      isActive: true,
      deletedAt: null,
    };

    this.users.push(created);
    return this.sanitize(created);
  }

  updateUser(actorUserId: string, userId: string, input: UpdateAppUserInput): Omit<AppUser, 'passwordHash'> {
    const permissions = this.getSystemPermissionsForActor(actorUserId);
    assertSystemPermission(this.permissionsService.hasSystemPermission(permissions, 'users.update.basic'));

    const user = this.getActiveUser(userId);

    if (input.systemRole && input.systemRole !== user.systemRole) {
      assertSystemPermission(this.permissionsService.hasSystemPermission(permissions, 'users.manage.system-role'));
    }

    user.username = input.username ?? user.username;
    user.email = input.email ?? user.email;
    user.name = input.name ?? user.name;
    user.systemRole = input.systemRole ?? user.systemRole;
    user.isActive = input.isActive ?? user.isActive;

    return this.sanitize(user);
  }

  toggleUserStatus(actorUserId: string, userId: string): Omit<AppUser, 'passwordHash'> {
    const permissions = this.getSystemPermissionsForActor(actorUserId);
    assertSystemPermission(this.permissionsService.hasSystemPermission(permissions, 'users.toggle.active'));

    const user = this.getActiveUser(userId);

    user.isActive = !user.isActive;
    return this.sanitize(user);
  }

  deleteUser(actorUserId: string, userId: string): Omit<AppUser, 'passwordHash'> {
    const permissions = this.getSystemPermissionsForActor(actorUserId);
    assertSystemPermission(this.permissionsService.hasSystemPermission(permissions, 'users.delete'));

    if (actorUserId === userId) {
      throw new ForbiddenException('System administrators cannot delete themselves');
    }

    const user = this.getActiveUser(userId);
    user.isActive = false;
    user.deletedAt = new Date().toISOString();
    return this.sanitize(user);
  }

  getProfile(userId: string): Omit<AppUser, 'passwordHash'> {
    const user = this.getActiveUser(userId);
    return this.sanitize(user);
  }

  updateProfile(userId: string, input: Pick<UpdateAppUserInput, 'username' | 'email' | 'name'>): Omit<AppUser, 'passwordHash'> {
    const user = this.getActiveUser(userId);

    user.username = input.username ?? user.username;
    user.email = input.email ?? user.email;
    user.name = input.name ?? user.name;

    return this.sanitize(user);
  }

  updatePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = this.getActiveUser(userId);

    if (user.passwordHash !== currentPassword) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    user.passwordHash = newPassword;
    return { success: true };
  }

  async findByIdentifier(identifier: string): Promise<AppUser | undefined> {
    return this.users.find((user) => !user.deletedAt && (user.email === identifier || user.username === identifier));
  }

  async findById(id: string): Promise<AppUser | undefined> {
    return this.users.find((user) => user.id === id && !user.deletedAt);
  }
}
