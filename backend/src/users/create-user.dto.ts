import { IsEmail, IsIn, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  username!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @IsString()
  @MinLength(8)
  password!: string;

  @IsIn(['SYSTEM_ADMIN', 'PROJECT_MANAGER', 'EMPLOYEE'])
  systemRole!: 'SYSTEM_ADMIN' | 'PROJECT_MANAGER' | 'EMPLOYEE';
}
