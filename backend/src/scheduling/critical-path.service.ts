import { Injectable } from '@nestjs/common';
import { DependenciesService } from '../dependencies/dependencies.service';
import { TasksService } from '../tasks/tasks.service';

export type CriticalPathResult = {
  pathTaskIds: string[];
  totalDurationDays: number;
};

@Injectable()
export class CriticalPathService {
  constructor(
    private readonly tasksService: TasksService,
    private readonly dependenciesService: DependenciesService,
  ) {}

  async calculate(projectId: string): Promise<CriticalPathResult> {
    const tasks = (await this.tasksService.listByProject(projectId)).filter((task) => task.type !== 'SUMMARY');
    const dependencies = await this.dependenciesService.listByProject(projectId);

    const incomingCount = new Map<string, number>();
    const adjacency = new Map<string, string[]>();
    const durationMap = new Map<string, number>();
    const distance = new Map<string, number>();
    const previous = new Map<string, string | null>();

    tasks.forEach((task) => {
      incomingCount.set(task.id, 0);
      adjacency.set(task.id, []);
      durationMap.set(task.id, task.durationDays ?? 1);
      distance.set(task.id, task.durationDays ?? 1);
      previous.set(task.id, null);
    });

    dependencies.forEach((dependency) => {
      adjacency.get(dependency.predecessorTaskId)?.push(dependency.successorTaskId);
      incomingCount.set(dependency.successorTaskId, (incomingCount.get(dependency.successorTaskId) ?? 0) + 1);
    });

    const queue = [...tasks.filter((task) => (incomingCount.get(task.id) ?? 0) === 0).map((task) => task.id)];
    const ordered: string[] = [];

    while (queue.length > 0) {
      const current = queue.shift()!;
      ordered.push(current);
      for (const neighbor of adjacency.get(current) ?? []) {
        incomingCount.set(neighbor, (incomingCount.get(neighbor) ?? 1) - 1);
        if ((incomingCount.get(neighbor) ?? 0) === 0) {
          queue.push(neighbor);
        }
      }
    }

    ordered.forEach((taskId) => {
      const currentDistance = distance.get(taskId) ?? 0;
      for (const neighbor of adjacency.get(taskId) ?? []) {
        const candidate = currentDistance + (durationMap.get(neighbor) ?? 1);
        if (candidate > (distance.get(neighbor) ?? 0)) {
          distance.set(neighbor, candidate);
          previous.set(neighbor, taskId);
        }
      }
    });

    let endTaskId: string | null = null;
    let maxDistance = 0;
    distance.forEach((value, taskId) => {
      if (value > maxDistance) {
        maxDistance = value;
        endTaskId = taskId;
      }
    });

    const pathTaskIds: string[] = [];
    let cursor: string | null = endTaskId;
    while (cursor) {
      pathTaskIds.unshift(cursor);
      cursor = previous.get(cursor) ?? null;
    }

    return { pathTaskIds, totalDurationDays: maxDistance };
  }
}
