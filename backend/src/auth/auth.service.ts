import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import { PermissionsService } from './permissions.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  private readonly permissionsService = new PermissionsService();

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const user = await this.usersService.findByIdentifier(loginDto.identifier);

    if (!user || user.passwordHash !== loginDto.password) {
      throw new UnauthorizedException('Invalid username/email or password');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      systemRole: user.systemRole,
    };

    return {
      accessToken: await this.jwtService.signAsync(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        systemRole: user.systemRole,
        systemPermissions: this.permissionsService.getSystemPermissions(user.systemRole),
      },
    };
  }

  async getCurrentUser(userId: string) {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      systemRole: user.systemRole,
      systemPermissions: this.permissionsService.getSystemPermissions(user.systemRole),
    };
  }
}
