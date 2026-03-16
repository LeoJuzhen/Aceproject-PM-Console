import { Injectable } from '@nestjs/common';
import { createId } from '../common/create-id';
import { DependencyRepository } from './dependency.repository';
import { TaskDependencyRecord } from '../dependencies/dependency.types';
import { CreateDependencyDto } from '../dependencies/dto/create-dependency.dto';
import { UpdateDependencyDto } from '../dependencies/dto/update-dependency.dto';

@Injectable()
export class InMemoryDependencyRepository extends DependencyRepository {
  private readonly dependencies: TaskDependencyRecord[] = [
    { id: 'dep_1', projectId: 'project_seed_1', predecessorTaskId: 'task_a', successorTaskId: 'task_d', type: 'FS', lagDays: 0 },
    { id: 'dep_2', projectId: 'project_seed_1', predecessorTaskId: 'task_d', successorTaskId: 'task_e', type: 'FS', lagDays: 0 },
  ];

  async listByProject(projectId: string): Promise<TaskDependencyRecord[]> {
    return this.dependencies.filter((dependency) => dependency.projectId === projectId);
  }

  async create(projectId: string, dto: CreateDependencyDto): Promise<TaskDependencyRecord> {
    const dependency: TaskDependencyRecord = {
      id: createId('dependency'),
      projectId,
      predecessorTaskId: dto.predecessorTaskId,
      successorTaskId: dto.successorTaskId,
      type: dto.type,
      lagDays: dto.lagDays,
    };
    this.dependencies.push(dependency);
    return dependency;
  }

  async update(dependencyId: string, dto: UpdateDependencyDto): Promise<TaskDependencyRecord | undefined> {
    const dependency = this.dependencies.find((item) => item.id === dependencyId);
    if (!dependency) {
      return undefined;
    }

    dependency.predecessorTaskId = dto.predecessorTaskId;
    dependency.successorTaskId = dto.successorTaskId;
    dependency.type = dto.type;
    dependency.lagDays = dto.lagDays;
    return dependency;
  }

  async remove(dependencyId: string): Promise<TaskDependencyRecord | undefined> {
    const index = this.dependencies.findIndex((dependency) => dependency.id === dependencyId);
    if (index < 0) {
      return undefined;
    }
    const [deleted] = this.dependencies.splice(index, 1);
    return deleted;
  }

  async listAll(): Promise<TaskDependencyRecord[]> {
    return [...this.dependencies];
  }
}
