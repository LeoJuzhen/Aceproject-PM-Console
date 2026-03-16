import { DependenciesService } from '../../src/dependencies/dependencies.service';
import { ProjectCalendarsService } from '../../src/project-calendars/project-calendars.service';
import { InMemoryDependencyRepository } from '../../src/persistence/in-memory-dependency.repository';
import { InMemoryTaskRepository } from '../../src/persistence/in-memory-task.repository';
import { DependencyValidatorService } from '../../src/scheduling/dependency-validator.service';
import { AutoSchedulingService } from '../../src/scheduling/auto-scheduling.service';
import { BusinessCalendarService } from '../../src/scheduling/business-calendar.service';
import { TaskRollupService } from '../../src/tasks/task-rollup.service';
import { TasksService } from '../../src/tasks/tasks.service';

describe('AutoSchedulingService', () => {
  const taskRepository = new InMemoryTaskRepository();
  const tasksService = new TasksService(taskRepository);
  const dependencyValidator = new DependencyValidatorService(tasksService);
  const dependencyRepository = new InMemoryDependencyRepository();
  const dependenciesService = new DependenciesService(dependencyValidator, dependencyRepository);
  const calendarsService = new ProjectCalendarsService();
  const businessCalendarService = new BusinessCalendarService();
  const taskRollupService = new TaskRollupService();
  const service = new AutoSchedulingService(
    tasksService,
    dependenciesService,
    calendarsService,
    businessCalendarService,
    taskRollupService,
  );

  it('recalculates schedule and preserves branches', async () => {
    const summary = await tasksService.create('project_seed_1', { name: 'Phase 1', type: 'SUMMARY' }, 0, 0);
    const predecessor = await tasksService.create('project_seed_1', { name: 'Task A', durationDays: 2 }, 1, 0);
    predecessor.parentTaskId = summary.id;
    predecessor.startDate = '2026-03-16T00:00:00.000Z';
    predecessor.endDate = '2026-03-17T00:00:00.000Z';
    const successor = await tasksService.create('project_seed_1', { name: 'Task B', durationDays: 3 }, 1, 1);
    successor.parentTaskId = summary.id;
    const unaffected = await tasksService.create('project_seed_1', { name: 'Task C', durationDays: 1 }, 0, 2);
    unaffected.startDate = '2026-03-25T00:00:00.000Z';
    unaffected.endDate = '2026-03-25T00:00:00.000Z';

    await dependenciesService.create('project_seed_1', {
      predecessorTaskId: predecessor.id,
      successorTaskId: successor.id,
      type: 'FS',
      lagDays: 0,
    });

    predecessor.endDate = '2026-03-20T00:00:00.000Z';
    const result = await service.recalculate('project_seed_1');
    const changed = result.changes.find((item) => item.taskId === successor.id);
    expect(changed?.nextStartDate).toBe('2026-03-23T00:00:00.000Z');

    const secondPredecessor = await tasksService.create('project_seed_1', { name: 'Task D', durationDays: 1 }, 0, 3);
    secondPredecessor.startDate = '2026-03-26T00:00:00.000Z';
    secondPredecessor.endDate = '2026-03-26T00:00:00.000Z';
    const secondSuccessor = await tasksService.create('project_seed_1', { name: 'Task E', durationDays: 1 }, 0, 4);
    await dependenciesService.create('project_seed_1', {
      predecessorTaskId: secondPredecessor.id,
      successorTaskId: secondSuccessor.id,
      type: 'SS',
      lagDays: 1,
    });

    await service.recalculate('project_seed_1');
    expect(secondSuccessor.startDate).toBe('2026-03-27T00:00:00.000Z');
    expect(successor.startDate).toBe('2026-03-23T00:00:00.000Z');
    expect(summary.startDate).toBe('2026-03-16T00:00:00.000Z');
    expect(summary.endDate).not.toBeNull();
    expect(unaffected.startDate).toBe('2026-03-25T00:00:00.000Z');
  });
});
