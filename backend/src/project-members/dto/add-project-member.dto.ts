import { IsIn, IsString } from 'class-validator';

export class AddProjectMemberDto {
  @IsString()
  userId!: string;

  @IsIn(['PROJECT_ADMIN', 'PROJECT_MANAGER', 'PROJECT_MEMBER', 'READ_ONLY_MEMBER'])
  role!: 'PROJECT_ADMIN' | 'PROJECT_MANAGER' | 'PROJECT_MEMBER' | 'READ_ONLY_MEMBER';
}
