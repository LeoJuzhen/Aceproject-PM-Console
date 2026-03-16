import { JwtService } from '@nestjs/jwt';
import { AuthService } from '../../src/auth/auth.service';
import { UsersService } from '../../src/users/users.service';

describe('AuthService', () => {
  const jwtService = new JwtService({ secret: 'dev-secret' });
  const usersService = new UsersService();
  const service = new AuthService(usersService, jwtService);

  it('includes computed system permissions in login responses', async () => {
    const result = await service.login({
      identifier: 'pm@company.com',
      password: 'Password123!',
    });

    expect(result.user.systemRole).toBe('PROJECT_MANAGER');
    expect(result.user.systemPermissions).toEqual(expect.arrayContaining(['users.read.all', 'projects.members.assign']));
  });
});
