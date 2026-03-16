import { IsBoolean, IsIn, IsOptional } from 'class-validator';

export class UpdateProjectSettingsDto {
  @IsOptional()
  @IsIn(['MANUAL', 'AUTOMATIC'])
  scheduleMode?: 'MANUAL' | 'AUTOMATIC';

  @IsOptional()
  @IsBoolean()
  criticalPathEnabled?: boolean;
}
