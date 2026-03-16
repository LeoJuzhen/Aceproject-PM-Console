import { IsArray, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class UpdateProjectCalendarDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(23)
  workdayStartHour?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(24)
  workdayEndHour?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  workingDays?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  holidays?: string[];
}
