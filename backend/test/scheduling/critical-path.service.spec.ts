import { DependenciesService } from '../../src/dependencies/dependencies.service';
import { InMemoryDependencyRepository } from '../../src/persistence/in-memory-dependency.repository';
import { InMemoryTaskRepository } from '../../src/persistence/in-memory-task.repository';
import { DependencyValidatorService } from '../../src/scheduling/dependency-validator.service';
import { CriticalPathService } from '../../src/scheduling/critical-path.service';
import { TasksService } from '../../src/tasks/tasks.service';

describe('CriticalPathService', () => {
  const taskRepository = new InMemoryTaskRepository();
  const tasksService = new TasksService(taskRepository);
  const dependencyValidator = new DependencyValidatorService(tasksService);
  const dependencyRepository = new InMemoryDependencyRepository();
  const dependenciesService = new DependenciesService(dependencyValidator, dependencyRepository);
  const service = new CriticalPathService(tasksService, dependenciesService);

  it('calculates critical path on a dependency graph', async () => {
    const taskA = await tasksService.create('project_seed_1', { name: 'A', durationDays: 2 }, 0, 0);
    const taskB = await tasksService.create('project_seed_1', { name: 'B', durationDays: 3 }, 0, 1);
    const taskC = await tasksService.create('project_seed_1', { name: 'C', durationDays: 5 }, 0, 2);
    const taskD = await tasksService.create('project_seed_1', { name: 'D', durationDays: 1 }, 0, 3);

    await dependenciesService.create('project_seed_1', { predecessorTaskId: taskA.id, successorTaskId: taskB.id, type: 'FS', lagDays: 0 });
    await dependenciesService.create('project_seed_1', { predecessorTaskId: taskB.id, successorTaskId: taskC.id, type: 'FS', lagDays: 0 });
    await dependenciesService.create('project_seed_1', { predecessorTaskId: taskA.id, successorTaskId: taskD.id, type: 'FS', lagDays: 0 });

    const result = await service.calculate('project_seed_1');
    expect(result.pathTaskIds).toEqual([taskA.id, taskB.id, taskC.id]);
    expect(result.totalDurationDays).toBe(10);
  });
});
