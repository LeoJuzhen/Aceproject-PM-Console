export type SystemRole = 'SYSTEM_ADMIN' | 'PROJECT_MANAGER' | 'EMPLOYEE';

export type ProjectRole = 'PROJECT_ADMIN' | 'PROJECT_MANAGER' | 'PROJECT_MEMBER' | 'READ_ONLY_MEMBER';

export type SystemPermission =
  | 'users.read.all'
  | 'users.create'
  | 'users.update.basic'
  | 'users.toggle.active'
  | 'users.delete'
  | 'users.manage.system-role'
  | 'projects.read.all'
  | 'projects.read.assigned'
  | 'projects.create'
  | 'projects.update'
  | 'projects.members.assign'
  | 'projects.members.view.all-users'
  | 'project.read'
  | 'project.update'
  | 'project.wbs.read'
  | 'project.wbs.edit'
  | 'project.gantt.read'
  | 'project.gantt.edit'
  | 'project.settings.read'
  | 'project.settings.update'
  | 'settings.manage.system';

export function hasSystemPermission(
  permissions: SystemPermission[] | undefined,
  permission: SystemPermission,
) {
  return permissions?.includes(permission) ?? false;
}

function hasProjectRole(projectRole: ProjectRole | undefined, allowedRoles: ProjectRole[]) {
  return projectRole ? allowedRoles.includes(projectRole) : false;
}

export function canManageProjectMembers(
  systemPermissions: SystemPermission[] | undefined,
  projectRole?: ProjectRole,
) {
  return hasSystemPermission(systemPermissions, 'projects.members.assign')
    || hasProjectRole(projectRole, ['PROJECT_ADMIN', 'PROJECT_MANAGER']);
}

export function canReadUsers(systemPermissions: SystemPermission[] | undefined) {
  return hasSystemPermission(systemPermissions, 'users.read.all');
}

export function canCreateUsers(systemPermissions: SystemPermission[] | undefined) {
  return hasSystemPermission(systemPermissions, 'users.create');
}

export function canUpdateUsers(systemPermissions: SystemPermission[] | undefined) {
  return hasSystemPermission(systemPermissions, 'users.update.basic');
}

export function canToggleUsers(systemPermissions: SystemPermission[] | undefined) {
  return hasSystemPermission(systemPermissions, 'users.toggle.active');
}

export function canDeleteUsers(systemPermissions: SystemPermission[] | undefined) {
  return hasSystemPermission(systemPermissions, 'users.delete');
}

export function canManageSystemRoles(systemPermissions: SystemPermission[] | undefined) {
  return hasSystemPermission(systemPermissions, 'users.manage.system-role');
}

export function canViewAllUsersForProjectAssignment(systemPermissions: SystemPermission[] | undefined) {
  return hasSystemPermission(systemPermissions, 'projects.members.view.all-users');
}

export function canReadProject(systemPermissions: SystemPermission[] | undefined, projectRole?: ProjectRole) {
  return hasSystemPermission(systemPermissions, 'project.read')
    || hasProjectRole(projectRole, ['PROJECT_ADMIN', 'PROJECT_MANAGER', 'PROJECT_MEMBER', 'READ_ONLY_MEMBER']);
}

export function canUpdateProject(systemPermissions: SystemPermission[] | undefined, projectRole?: ProjectRole) {
  return hasSystemPermission(systemPermissions, 'project.update')
    || hasProjectRole(projectRole, ['PROJECT_ADMIN']);
}

export function canReadWbs(systemPermissions: SystemPermission[] | undefined, projectRole?: ProjectRole) {
  return hasSystemPermission(systemPermissions, 'project.wbs.read')
    || hasProjectRole(projectRole, ['PROJECT_ADMIN', 'PROJECT_MANAGER', 'PROJECT_MEMBER', 'READ_ONLY_MEMBER']);
}

export function canEditWbs(systemPermissions: SystemPermission[] | undefined, projectRole?: ProjectRole) {
  return hasSystemPermission(systemPermissions, 'project.wbs.edit')
    || hasProjectRole(projectRole, ['PROJECT_ADMIN', 'PROJECT_MANAGER']);
}

export function canReadGantt(systemPermissions: SystemPermission[] | undefined, projectRole?: ProjectRole) {
  return hasSystemPermission(systemPermissions, 'project.gantt.read')
    || hasProjectRole(projectRole, ['PROJECT_ADMIN', 'PROJECT_MANAGER', 'PROJECT_MEMBER', 'READ_ONLY_MEMBER']);
}

export function canEditGantt(systemPermissions: SystemPermission[] | undefined, projectRole?: ProjectRole) {
  return hasSystemPermission(systemPermissions, 'project.gantt.edit')
    || hasProjectRole(projectRole, ['PROJECT_ADMIN', 'PROJECT_MANAGER']);
}

export function canReadProjectSettings(systemPermissions: SystemPermission[] | undefined, projectRole?: ProjectRole) {
  return hasSystemPermission(systemPermissions, 'project.settings.read')
    || hasProjectRole(projectRole, ['PROJECT_ADMIN', 'PROJECT_MANAGER', 'PROJECT_MEMBER', 'READ_ONLY_MEMBER']);
}

export function canEditProjectSettings(systemPermissions: SystemPermission[] | undefined, projectRole?: ProjectRole) {
  return hasSystemPermission(systemPermissions, 'project.settings.update')
    || hasProjectRole(projectRole, ['PROJECT_ADMIN']);
}
