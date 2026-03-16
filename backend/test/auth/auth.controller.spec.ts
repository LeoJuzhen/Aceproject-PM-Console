import { JwtService } from '@nestjs/jwt';
import { AuthController } from '../../src/auth/auth.controller';
import { AuthService } from '../../src/auth/auth.service';
import { UsersService } from '../../src/users/users.service';

describe('AuthController', () => {
  const jwtService = new JwtService({ secret: 'dev-secret' });
  const usersService = new UsersService();
  const authService = new AuthService(usersService, jwtService);
  const controller = new AuthController(authService, jwtService);

  it('returns a token and user payload for valid identifier login with email', async () => {
    const result = await controller.login({
      identifier: 'admin@company.com',
      password: 'Password123!',
    });

    expect(result.accessToken).toEqual(expect.any(String));
    expect(result.user.email).toBe('admin@company.com');
  });

  it('returns a token and user payload for valid identifier login with username', async () => {
    const result = await controller.login({
      identifier: 'leo',
      password: 'Password123!',
    });

    expect(result.user.name).toBe('Leo');
    expect(result.user.systemRole).toBe('SYSTEM_ADMIN');
  });
});
