import { BadRequestException, Injectable } from '@nestjs/common';
import { TaskDependencyRecord } from '../dependencies/dependency.types';
import { TasksService } from '../tasks/tasks.service';
import { CreateDependencyDto } from '../dependencies/dto/create-dependency.dto';
import { UpdateDependencyDto } from '../dependencies/dto/update-dependency.dto';

@Injectable()
export class DependencyValidatorService {
  constructor(private readonly tasksService: TasksService) {}

  async validateCreate(projectId: string, dto: CreateDependencyDto, existing: TaskDependencyRecord[]) {
    const predecessor = await this.tasksService.findById(dto.predecessorTaskId);
    const successor = await this.tasksService.findById(dto.successorTaskId);

    if (predecessor.projectId !== projectId || successor.projectId !== projectId) {
      throw new BadRequestException('Dependencies cannot cross project boundaries');
    }

    if (dto.predecessorTaskId === dto.successorTaskId) {
      throw new BadRequestException('Task cannot depend on itself');
    }

    if (this.wouldCreateCycle(dto.predecessorTaskId, dto.successorTaskId, existing)) {
      throw new BadRequestException('Circular dependency detected');
    }
  }

  async validateUpdate(
    dependencyId: string,
    projectId: string,
    dto: UpdateDependencyDto,
    existing: TaskDependencyRecord[],
  ) {
    await this.validateCreate(projectId, dto, existing.filter((dependency) => dependency.id !== dependencyId));
  }

  private wouldCreateCycle(predecessorTaskId: string, successorTaskId: string, existing: TaskDependencyRecord[]): boolean {
    const adjacency = new Map<string, string[]>();

    for (const dependency of existing) {
      const nextItems = adjacency.get(dependency.predecessorTaskId) ?? [];
      nextItems.push(dependency.successorTaskId);
      adjacency.set(dependency.predecessorTaskId, nextItems);
    }

    const nextItems = adjacency.get(predecessorTaskId) ?? [];
    nextItems.push(successorTaskId);
    adjacency.set(predecessorTaskId, nextItems);

    const stack = [successorTaskId];
    const visited = new Set<string>();

    while (stack.length > 0) {
      const current = stack.pop()!;
      if (current === predecessorTaskId) {
        return true;
      }
      if (visited.has(current)) {
        continue;
      }
      visited.add(current);
      const neighbors = adjacency.get(current) ?? [];
      neighbors.forEach((neighbor) => stack.push(neighbor));
    }

    return false;
  }
}
