import { DependenciesService } from '../../src/dependencies/dependencies.service';
import { InMemoryDependencyRepository } from '../../src/persistence/in-memory-dependency.repository';
import { InMemoryTaskRepository } from '../../src/persistence/in-memory-task.repository';
import { DependencyValidatorService } from '../../src/scheduling/dependency-validator.service';
import { TasksService } from '../../src/tasks/tasks.service';

describe('DependencyValidatorService', () => {
  const taskRepository = new InMemoryTaskRepository();
  const tasksService = new TasksService(taskRepository);
  const validator = new DependencyValidatorService(tasksService);
  const dependencyRepository = new InMemoryDependencyRepository();
  const dependenciesService = new DependenciesService(validator, dependencyRepository);

  it('creates and validates dependencies', async () => {
    const projectA = 'project_seed_1';
    const projectB = 'project_other';
    const taskA = await tasksService.create(projectA, { name: 'Task A' }, 0, 0);
    const taskB = await tasksService.create(projectA, { name: 'Task B' }, 0, 1);
    const taskC = await tasksService.create(projectA, { name: 'Task C' }, 0, 2);
    const taskForeign = await tasksService.create(projectB, { name: 'Foreign Task' }, 0, 0);

    const fsDependency = await dependenciesService.create(projectA, {
      predecessorTaskId: taskA.id,
      successorTaskId: taskB.id,
      type: 'FS',
      lagDays: 0,
    });
    expect(fsDependency.type).toBe('FS');

    const ssDependency = await dependenciesService.create(projectA, {
      predecessorTaskId: taskA.id,
      successorTaskId: taskC.id,
      type: 'SS',
      lagDays: 1,
    });
    expect(ssDependency.type).toBe('SS');
    expect(ssDependency.lagDays).toBe(1);

    await expect(
      dependenciesService.create(projectA, {
        predecessorTaskId: taskB.id,
        successorTaskId: taskA.id,
        type: 'FS',
        lagDays: 0,
      }),
    ).rejects.toThrow('Circular dependency detected');

    await expect(
      dependenciesService.create(projectA, {
        predecessorTaskId: taskA.id,
        successorTaskId: taskForeign.id,
        type: 'FS',
        lagDays: 0,
      }),
    ).rejects.toThrow('Dependencies cannot cross project boundaries');

    const dependency = await dependenciesService.create(projectA, {
      predecessorTaskId: taskC.id,
      successorTaskId: taskB.id,
      type: 'FF',
      lagDays: 0,
    });

    const deleted = await dependenciesService.remove(dependency.id);
    expect(deleted.id).toBe(dependency.id);
  });
});
