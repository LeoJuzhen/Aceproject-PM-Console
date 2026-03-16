import { UsersService } from '../src/users/users.service';

function createService() {
  return new UsersService();
}

describe('UsersService', () => {
  it('lists seeded users', () => {
    const service = createService();
    const users = service.listUsers('user_admin_1');
    expect(users.length).toBeGreaterThan(0);
  });

  it('allows system-level project managers to list all users', () => {
    const service = createService();
    const users = service.listUsers('user_pm_1');
    expect(users.length).toBeGreaterThan(0);
  });

  it('blocks employees from listing all users', () => {
    const service = createService();
    expect(() => service.listUsers('user_emma_1')).toThrow('Missing required system permission');
  });

  it('creates a new user', () => {
    const service = createService();
    const user = service.createUser('user_admin_1', {
      username: 'new.user',
      email: 'new.user@company.com',
      name: 'New User',
      password: 'Password123!',
      systemRole: 'EMPLOYEE',
    });
    expect(user.username).toBe('new.user');
    expect(user.isActive).toBe(true);
  });

  it('prevents system-level project managers from assigning system roles', () => {
    const service = createService();
    expect(() => service.createUser('user_pm_1', {
      username: 'new.pm',
      email: 'new.pm@company.com',
      name: 'New PM',
      password: 'Password123!',
      systemRole: 'PROJECT_MANAGER',
    })).toThrow('Missing required system permission');
  });

  it('logically deletes users and hides them from active listings', () => {
    const service = createService();
    const target = service.createUser('user_admin_1', {
      username: 'deletable.user',
      email: 'deletable.user@company.com',
      name: 'Delete Me',
      password: 'Password123!',
      systemRole: 'EMPLOYEE',
    });

    service.deleteUser('user_admin_1', target.id);

    expect(service.listUsers('user_admin_1').map((user) => user.id)).not.toContain(target.id);
  });

  it('returns a deleted-user placeholder from public lookups', () => {
    const service = createService();
    const target = service.createUser('user_admin_1', {
      username: 'history.user',
      email: 'history.user@company.com',
      name: 'History User',
      password: 'Password123!',
      systemRole: 'EMPLOYEE',
    });

    service.deleteUser('user_admin_1', target.id);

    expect(service.findPublicById(target.id)).toMatchObject({
      id: target.id,
      name: '已删除用户',
      isActive: false,
    });
  });

  it('rejects self deletion for system administrators', () => {
    const service = createService();
    expect(() => service.deleteUser('user_admin_1', 'user_admin_1')).toThrow('System administrators cannot delete themselves');
  });

  it('blocks non-admin deletion attempts', () => {
    const service = createService();
    expect(() => service.deleteUser('user_pm_1', 'user_emma_1')).toThrow('Missing required system permission');
  });

  it('does not authenticate deleted users by identifier', async () => {
    const service = createService();
    const target = service.createUser('user_admin_1', {
      username: 'deleted.login',
      email: 'deleted.login@company.com',
      name: 'Deleted Login',
      password: 'Password123!',
      systemRole: 'EMPLOYEE',
    });

    service.deleteUser('user_admin_1', target.id);

    await expect(service.findByIdentifier('deleted.login')).resolves.toBeUndefined();
    await expect(service.findById(target.id)).resolves.toBeUndefined();
  });

  it('updates current profile fields', () => {
    const service = createService();
    const user = service.updateProfile('user_admin_1', {
      name: 'Leo Admin',
      email: 'leo.admin@company.com',
    });
    expect(user.name).toBe('Leo Admin');
    expect(user.email).toBe('leo.admin@company.com');
  });

  it('finds a user by identifier using username or email', async () => {
    const service = createService();
    await expect(service.findByIdentifier('leo')).resolves.toMatchObject({
      id: 'user_admin_1',
      username: 'leo',
    });

    await expect(service.findByIdentifier('emma@company.com')).resolves.toMatchObject({
      id: 'user_emma_1',
      email: 'emma@company.com',
    });
  });

  it('updates password when current password matches', () => {
    const service = createService();
    const result = service.updatePassword('user_admin_1', 'Password123!', 'NewPassword123!');
    expect(result.success).toBe(true);
  });

  it('toggles user active status', () => {
    const service = createService();
    const updated = service.toggleUserStatus('user_admin_1', 'user_emma_1');
    expect(updated.isActive).toBe(false);
  });
});
