import { IsBoolean, IsEmail, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MaxLength(50)
  username?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsIn(['SYSTEM_ADMIN', 'PROJECT_MANAGER', 'EMPLOYEE'])
  systemRole?: 'SYSTEM_ADMIN' | 'PROJECT_MANAGER' | 'EMPLOYEE';

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
