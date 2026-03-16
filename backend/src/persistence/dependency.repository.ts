import { TaskDependencyRecord } from '../dependencies/dependency.types';
import { CreateDependencyDto } from '../dependencies/dto/create-dependency.dto';
import { UpdateDependencyDto } from '../dependencies/dto/update-dependency.dto';

export abstract class DependencyRepository {
  abstract listByProject(projectId: string): Promise<TaskDependencyRecord[]>;
  abstract create(projectId: string, dto: CreateDependencyDto): Promise<TaskDependencyRecord>;
  abstract update(dependencyId: string, dto: UpdateDependencyDto): Promise<TaskDependencyRecord | undefined>;
  abstract remove(dependencyId: string): Promise<TaskDependencyRecord | undefined>;
  abstract listAll(): Promise<TaskDependencyRecord[]>;
}
