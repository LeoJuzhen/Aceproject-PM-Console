import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { assertProjectPermission, assertSystemPermission } from '../auth/authorization.helpers';
import { PermissionsService } from '../auth/permissions.service';
import { ProjectPermission, SystemPermission } from '../auth/permissions.types';
import { createId } from '../common/create-id';
import { UsersService } from '../users/users.service';
import { AddProjectMemberDto } from './dto/add-project-member.dto';
import { ProjectMemberRecord, ProjectRole } from '../projects/project.types';

const PROJECT_SCOPED_SYSTEM_PERMISSIONS: ProjectPermission[] = [
  'project.read',
  'project.update',
  'project.wbs.read',
  'project.wbs.edit',
  'project.gantt.read',
  'project.gantt.edit',
  'project.settings.read',
  'project.settings.update',
];

@Injectable()
export class ProjectMembersService {
  private readonly permissionsService = new PermissionsService();

  private readonly memberships: ProjectMemberRecord[] = [
    {
      id: 'membership_seed_admin',
      projectId: 'project_seed_1',
      userId: 'user_admin_1',
      role: 'PROJECT_ADMIN',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'membership_seed_emma',
      projectId: 'project_seed_1',
      userId: 'user_emma_1',
      role: 'PROJECT_MANAGER',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'membership_seed_leo_member',
      projectId: 'project_seed_1',
      userId: 'user_leo_1',
      role: 'PROJECT_MEMBER',
      createdAt: new Date().toISOString(),
    },
  ];

  constructor(private readonly usersService: UsersService) {}

  getActorSystemPermissions(actorUserId: string): SystemPermission[] {
    const actor = this.usersService.findPublicById(actorUserId);
    if (!actor) {
      throw new UnauthorizedException('User not found');
    }

    return this.permissionsService.getSystemPermissions(actor.systemRole);
  }

  private getRoleProjectPermissions(projectId: string, actorUserId: string): ProjectPermission[] {
    const membership = this.getMembership(projectId, actorUserId);
    if (!membership) {
      return [];
    }

    return this.permissionsService.getProjectPermissions(membership.role);
  }

  getEffectiveProjectPermissions(projectId: string, actorUserId: string): ProjectPermission[] {
    const systemPermissions = this.getActorSystemPermissions(actorUserId);
    const elevatedProjectPermissions = PROJECT_SCOPED_SYSTEM_PERMISSIONS.filter((permission) =>
      systemPermissions.includes(permission as SystemPermission),
    );

    if (elevatedProjectPermissions.length > 0) {
      return elevatedProjectPermissions;
    }

    return this.getRoleProjectPermissions(projectId, actorUserId);
  }

  canAccessProject(projectId: string, actorUserId: string): boolean {
    const systemPermissions = this.getActorSystemPermissions(actorUserId);
    if (systemPermissions.includes('projects.read.all')) {
      return true;
    }

    if (!systemPermissions.includes('projects.read.assigned')) {
      return false;
    }

    return this.isProjectMember(projectId, actorUserId);
  }

  assertCanAccessProject(projectId: string, actorUserId: string) {
    assertProjectPermission(this.canAccessProject(projectId, actorUserId));
  }

  hasProjectPermission(projectId: string, actorUserId: string, permission: ProjectPermission): boolean {
    if (!this.canAccessProject(projectId, actorUserId)) {
      return false;
    }

    return this.getEffectiveProjectPermissions(projectId, actorUserId).includes(permission);
  }

  assertProjectPermission(projectId: string, actorUserId: string, permission: ProjectPermission) {
    assertProjectPermission(this.hasProjectPermission(projectId, actorUserId, permission));
  }

  assertSystemPermission(actorUserId: string, permission: SystemPermission) {
    assertSystemPermission(this.getActorSystemPermissions(actorUserId).includes(permission));
  }

  listByProject(projectId: string, actorUserId: string) {
    const canReadMembers = this.hasProjectPermission(projectId, actorUserId, 'project.members.read')
      || this.getActorSystemPermissions(actorUserId).includes('projects.members.assign');

    assertProjectPermission(canReadMembers);

    return this.memberships
      .filter((membership) => membership.projectId === projectId)
      .map((membership) => ({
        ...membership,
        user: this.usersService.findPublicById(membership.userId),
      }));
  }

  getMembership(projectId: string, userId: string) {
    return this.memberships.find(
      (membership) => membership.projectId === projectId && membership.userId === userId,
    );
  }

  isProjectMember(projectId: string, userId: string) {
    return Boolean(this.getMembership(projectId, userId));
  }

  addMember(projectId: string, actorUserId: string, dto: AddProjectMemberDto) {
    const canManageMembers = this.hasProjectPermission(projectId, actorUserId, 'project.members.manage')
      || this.getActorSystemPermissions(actorUserId).includes('projects.members.assign');

    assertProjectPermission(canManageMembers);

    const existing = this.getMembership(projectId, dto.userId);
    if (existing) {
      return {
        ...existing,
        user: this.usersService.findPublicById(existing.userId),
      };
    }

    const membership: ProjectMemberRecord = {
      id: createId('membership'),
      projectId,
      userId: dto.userId,
      role: dto.role,
      createdAt: new Date().toISOString(),
    };

    this.memberships.push(membership);
    return {
      ...membership,
      user: this.usersService.findPublicById(membership.userId),
    };
  }

  updateMemberRole(projectId: string, actorUserId: string, userId: string, role: ProjectRole) {
    const canManageMembers = this.hasProjectPermission(projectId, actorUserId, 'project.members.manage')
      || this.getActorSystemPermissions(actorUserId).includes('projects.members.assign');

    assertProjectPermission(canManageMembers);

    const membership = this.getMembership(projectId, userId);
    if (!membership) {
      throw new NotFoundException('Project member not found');
    }

    membership.role = role;
    return {
      ...membership,
      user: this.usersService.findPublicById(membership.userId),
    };
  }

  removeMember(projectId: string, actorUserId: string, userId: string) {
    const canManageMembers = this.hasProjectPermission(projectId, actorUserId, 'project.members.manage')
      || this.getActorSystemPermissions(actorUserId).includes('projects.members.assign');

    assertProjectPermission(canManageMembers);

    const index = this.memberships.findIndex(
      (membership) => membership.projectId === projectId && membership.userId === userId,
    );
    if (index < 0) {
      throw new NotFoundException('Project member not found');
    }

    const [removed] = this.memberships.splice(index, 1);
    return {
      ...removed,
      user: this.usersService.findPublicById(removed.userId),
    };
  }

  removeMembershipsForUser(userId: string) {
    const removed = this.memberships.filter((membership) => membership.userId === userId);
    this.memberships.splice(0, this.memberships.length, ...this.memberships.filter((membership) => membership.userId !== userId));
    return removed;
  }

  ensureProjectRole(projectId: string, userId: string, allowedRoles: ProjectRole[]) {
    const membership = this.getMembership(projectId, userId);
    if (!membership) {
      return false;
    }

    return allowedRoles.includes(membership.role);
  }
}
