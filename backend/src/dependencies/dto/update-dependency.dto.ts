import { IsIn, IsInt, IsString, Min } from 'class-validator';

export class UpdateDependencyDto {
  @IsString()
  predecessorTaskId!: string;

  @IsString()
  successorTaskId!: string;

  @IsIn(['FS', 'SS', 'FF', 'SF'])
  type!: 'FS' | 'SS' | 'FF' | 'SF';

  @IsInt()
  @Min(0)
  lagDays!: number;
}
