import { ProjectRole, SystemRole } from '../projects/project.types';
import { ProjectPermission, SystemPermission } from './permissions.types';

const SYSTEM_PERMISSION_MAP: Record<SystemRole, SystemPermission[]> = {
  SYSTEM_ADMIN: [
    'users.read.all',
    'users.create',
    'users.update.basic',
    'users.toggle.active',
    'users.delete',
    'users.manage.system-role',
    'projects.read.all',
    'projects.create',
    'projects.update',
    'projects.members.assign',
    'projects.members.view.all-users',
    'project.read',
    'project.update',
    'project.wbs.read',
    'project.wbs.edit',
    'project.gantt.read',
    'project.gantt.edit',
    'project.settings.read',
    'project.settings.update',
    'settings.manage.system',
  ],
  PROJECT_MANAGER: [
    'users.read.all',
    'projects.read.all',
    'projects.create',
    'projects.update',
    'projects.members.assign',
    'projects.members.view.all-users',
    'project.read',
    'project.update',
    'project.wbs.read',
    'project.wbs.edit',
    'project.gantt.read',
    'project.gantt.edit',
    'project.settings.read',
    'project.settings.update',
  ],
  EMPLOYEE: [
    'projects.read.assigned',
  ],
};

const PROJECT_PERMISSION_MAP: Record<ProjectRole, ProjectPermission[]> = {
  PROJECT_ADMIN: [
    'project.read',
    'project.update',
    'project.members.read',
    'project.members.manage',
    'project.plan.edit',
    'project.schedule.manage',
    'project.reports.read',
    'project.activity.read',
    'project.wbs.read',
    'project.wbs.edit',
    'project.gantt.read',
    'project.gantt.edit',
    'project.settings.read',
    'project.settings.update',
  ],
  PROJECT_MANAGER: [
    'project.read',
    'project.members.read',
    'project.members.manage',
    'project.plan.edit',
    'project.schedule.manage',
    'project.reports.read',
    'project.activity.read',
    'project.wbs.read',
    'project.wbs.edit',
    'project.gantt.read',
    'project.gantt.edit',
    'project.settings.read',
  ],
  PROJECT_MEMBER: [
    'project.read',
    'project.members.read',
    'project.reports.read',
    'project.activity.read',
    'project.wbs.read',
    'project.gantt.read',
    'project.settings.read',
  ],
  READ_ONLY_MEMBER: [
    'project.read',
    'project.members.read',
    'project.reports.read',
    'project.activity.read',
    'project.wbs.read',
    'project.gantt.read',
    'project.settings.read',
  ],
};

export class PermissionsService {
  getSystemPermissions(role: SystemRole): SystemPermission[] {
    return [...SYSTEM_PERMISSION_MAP[role]];
  }

  getProjectPermissions(role: ProjectRole): ProjectPermission[] {
    return [...PROJECT_PERMISSION_MAP[role]];
  }

  hasSystemPermission(permissions: SystemPermission[], permission: SystemPermission): boolean {
    return permissions.includes(permission);
  }

  hasProjectPermission(permissions: ProjectPermission[], permission: ProjectPermission): boolean {
    return permissions.includes(permission);
  }
}
