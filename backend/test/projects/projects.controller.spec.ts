import { ForbiddenException } from '@nestjs/common';
import { ProjectMembersService } from '../../src/project-members/project-members.service';
import { ProjectsController } from '../../src/projects/projects.controller';
import { ProjectsService } from '../../src/projects/projects.service';
import { UsersService } from '../../src/users/users.service';

describe('ProjectsController', () => {
  const usersService = new UsersService();
  const projectMembersService = new ProjectMembersService(usersService);
  const projectsService = new ProjectsService(projectMembersService);
  const controller = new ProjectsController(projectsService);

  it('lists all active projects for a system-level project manager', () => {
    controller.createProject('user_admin_1', {
      name: 'Cross Project Initiative',
      code: 'CROSS',
      description: 'Visible to system-level project managers.',
    });

    const result = controller.listProjects('user_pm_1');

    expect(result).toHaveLength(2);
  });

  it('lists only assigned projects for an employee', () => {
    controller.createProject('user_admin_1', {
      name: 'Restricted Employee Project',
      code: 'REST',
      description: 'Not assigned to the employee.',
    });

    const result = controller.listProjects('user_leo_1');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('project_seed_1');
  });

  it('allows a system-level project manager to access project detail across projects', () => {
    const project = controller.createProject('user_admin_1', {
      name: 'Detail Access Project',
      code: 'DACCESS',
      description: 'Detail access test.',
    });

    const result = controller.getProject('user_pm_1', project.id);

    expect(result.id).toBe(project.id);
  });

  it('blocks employees from accessing unassigned project detail', () => {
    const project = controller.createProject('user_admin_1', {
      name: 'Hidden Employee Project',
      code: 'HIDE',
      description: 'Should not be accessible to non-members.',
    });

    expect(() => controller.getProject('user_leo_1', project.id)).toThrow(ForbiddenException);
  });

  it('allows a system-level project manager to update a project', () => {
    const project = controller.createProject('user_admin_1', {
      name: 'Update Access Project',
      code: 'UPD',
      description: 'Project update test.',
    });

    const updated = controller.updateProject('user_pm_1', project.id, {
      name: 'Updated By PM',
    });

    expect(updated.name).toBe('Updated By PM');
  });

  it('adds a member with project role', () => {
    const project = controller.createProject('user_admin_1', {
      name: 'Member Scope Project',
      code: 'MSP',
      description: 'Membership test',
    });

    const member = projectMembersService.addMember(project.id, 'user_admin_1', {
      userId: 'user_pm_1',
      role: 'PROJECT_MANAGER',
    });

    expect(member.projectId).toBe(project.id);
    expect(member.role).toBe('PROJECT_MANAGER');
  });
});
