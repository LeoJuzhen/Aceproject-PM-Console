import { PermissionsService } from '../../src/auth/permissions.service';

describe('PermissionsService', () => {
  const service = new PermissionsService();

  it('grants system administrators system-role management and user deletion', () => {
    const permissions = service.getSystemPermissions('SYSTEM_ADMIN');
    expect(permissions).toContain('users.manage.system-role');
    expect(permissions).toContain('users.delete');
  });

  it('grants system-level project managers project assignment permissions and project-domain edit permissions without system-role management or user deletion', () => {
    const permissions = service.getSystemPermissions('PROJECT_MANAGER');

    expect(permissions).toEqual(
      expect.arrayContaining([
        'users.read.all',
        'projects.members.assign',
        'projects.read.all',
        'project.wbs.edit',
        'project.gantt.edit',
        'project.settings.update',
      ]),
    );
    expect(permissions).not.toContain('users.manage.system-role');
    expect(permissions).not.toContain('users.delete');
  });

  it('grants project administrators project settings update permissions', () => {
    expect(service.getProjectPermissions('PROJECT_ADMIN')).toContain('project.settings.update');
  });

  it('grants project managers WBS and Gantt edit permissions but not project settings updates', () => {
    const permissions = service.getProjectPermissions('PROJECT_MANAGER');

    expect(permissions).toEqual(expect.arrayContaining(['project.wbs.edit', 'project.gantt.edit']));
    expect(permissions).not.toContain('project.settings.update');
  });

  it('keeps project members read-only for WBS and Gantt editing', () => {
    const permissions = service.getProjectPermissions('PROJECT_MEMBER');

    expect(permissions).toEqual(expect.arrayContaining(['project.wbs.read', 'project.gantt.read']));
    expect(permissions).not.toContain('project.wbs.edit');
    expect(permissions).not.toContain('project.gantt.edit');
  });

  it('does not grant planning edits to read-only members', () => {
    const permissions = service.getProjectPermissions('READ_ONLY_MEMBER');

    expect(permissions).toEqual(expect.arrayContaining(['project.wbs.read', 'project.gantt.read', 'project.settings.read']));
    expect(permissions).not.toContain('project.plan.edit');
    expect(permissions).not.toContain('project.settings.update');
  });
});
