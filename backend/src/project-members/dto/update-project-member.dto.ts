import { IsIn } from 'class-validator';

export class UpdateProjectMemberDto {
  @IsIn(['PROJECT_ADMIN', 'PROJECT_MANAGER', 'PROJECT_MEMBER', 'READ_ONLY_MEMBER'])
  role!: 'PROJECT_ADMIN' | 'PROJECT_MANAGER' | 'PROJECT_MEMBER' | 'READ_ONLY_MEMBER';
}
