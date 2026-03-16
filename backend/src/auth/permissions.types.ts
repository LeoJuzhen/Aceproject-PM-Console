import { ProjectRole, SystemRole } from '../projects/project.types';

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

export type ProjectPermission =
  | 'project.read'
  | 'project.update'
  | 'project.members.read'
  | 'project.members.manage'
  | 'project.plan.edit'
  | 'project.schedule.manage'
  | 'project.reports.read'
  | 'project.activity.read'
  | 'project.wbs.read'
  | 'project.wbs.edit'
  | 'project.gantt.read'
  | 'project.gantt.edit'
  | 'project.settings.read'
  | 'project.settings.update';

export type { ProjectRole, SystemRole };
