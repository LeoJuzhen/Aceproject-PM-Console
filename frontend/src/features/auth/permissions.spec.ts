import { describe, expect, it } from 'vitest';
import {
  canEditGantt,
  canEditProjectSettings,
  canEditWbs,
  canManageProjectMembers,
  canReadGantt,
  canReadProject,
  canReadProjectSettings,
  canReadWbs,
  hasSystemPermission,
} from './permissions';

describe('auth permissions', () => {
  it('allows system-level project managers to read all users', () => {
    expect(hasSystemPermission(['users.read.all'], 'users.read.all')).toBe(true);
  });

  it('prevents employees from managing users without matching permission', () => {
    expect(hasSystemPermission([], 'users.manage.system-role')).toBe(false);
  });

  it('allows project-level project managers to manage project members', () => {
    expect(canManageProjectMembers(['projects.members.assign'], 'PROJECT_MANAGER')).toBe(true);
  });

  it('prevents read-only members from managing project members', () => {
    expect(canManageProjectMembers([], 'READ_ONLY_MEMBER')).toBe(false);
  });

  it('allows system-level project managers to read and edit project-domain pages', () => {
    const systemPermissions = [
      'project.read',
      'project.update',
      'project.wbs.read',
      'project.wbs.edit',
      'project.gantt.read',
      'project.gantt.edit',
      'project.settings.read',
      'project.settings.update',
    ];

    expect(canReadProject(systemPermissions)).toBe(true);
    expect(canReadWbs(systemPermissions)).toBe(true);
    expect(canEditWbs(systemPermissions)).toBe(true);
    expect(canReadGantt(systemPermissions)).toBe(true);
    expect(canEditGantt(systemPermissions)).toBe(true);
    expect(canReadProjectSettings(systemPermissions)).toBe(true);
    expect(canEditProjectSettings(systemPermissions)).toBe(true);
  });

  it('allows project managers to edit WBS and Gantt but not settings', () => {
    expect(canReadWbs([], 'PROJECT_MANAGER')).toBe(true);
    expect(canEditWbs([], 'PROJECT_MANAGER')).toBe(true);
    expect(canReadGantt([], 'PROJECT_MANAGER')).toBe(true);
    expect(canEditGantt([], 'PROJECT_MANAGER')).toBe(true);
    expect(canReadProjectSettings([], 'PROJECT_MANAGER')).toBe(true);
    expect(canEditProjectSettings([], 'PROJECT_MANAGER')).toBe(false);
  });

  it('keeps project members and read-only members in read-only planning mode', () => {
    expect(canReadWbs([], 'PROJECT_MEMBER')).toBe(true);
    expect(canEditWbs([], 'PROJECT_MEMBER')).toBe(false);
    expect(canReadGantt([], 'READ_ONLY_MEMBER')).toBe(true);
    expect(canEditGantt([], 'READ_ONLY_MEMBER')).toBe(false);
  });
});
