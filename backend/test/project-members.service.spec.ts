import { ProjectMembersService } from '../src/project-members/project-members.service';
import { UsersService } from '../src/users/users.service';

describe('ProjectMembersService', () => {
  const usersService = new UsersService();
  const service = new ProjectMembersService(usersService);

  it('allows system-level project managers to list enriched project members', () => {
    const members = service.listByProject('project_seed_1', 'user_pm_1');
    expect(members.length).toBeGreaterThan(1);
    expect(members[0]).toHaveProperty('user');
  });

  it('allows project managers to update member roles within their project', () => {
    const updated = service.updateMemberRole('project_seed_1', 'user_emma_1', 'user_leo_1', 'PROJECT_MANAGER');
    expect(updated.role).toBe('PROJECT_MANAGER');
  });

  it('blocks read-only members from managing project membership', () => {
    service.updateMemberRole('project_seed_1', 'user_admin_1', 'user_leo_1', 'READ_ONLY_MEMBER');

    expect(() => service.removeMember('project_seed_1', 'user_leo_1', 'user_emma_1')).toThrow('Missing required project permission');
  });

  it('removes all memberships for a deleted user', () => {
    service.removeMembershipsForUser('user_leo_1');
    const members = service.listByProject('project_seed_1', 'user_admin_1');

    expect(members.map((member) => member.userId)).not.toContain('user_leo_1');
  });
});
