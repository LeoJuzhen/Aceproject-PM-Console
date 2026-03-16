import { IsObject, IsOptional, IsString } from 'class-validator';

export class CreateActivityLogDto {
  @IsString()
  projectId!: string;

  @IsOptional()
  @IsString()
  taskId?: string;

  @IsString()
  actorId!: string;

  @IsString()
  action!: string;

  @IsOptional()
  @IsObject()
  payload?: Record<string, unknown>;
}
