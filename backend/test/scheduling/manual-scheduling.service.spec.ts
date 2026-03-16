import { DependenciesService } from '../../src/dependencies/dependencies.service';
import { InMemoryDependencyRepository } from '../../src/persistence/in-memory-dependency.repository';
import { InMemoryTaskRepository } from '../../src/persistence/in-memory-task.repository';
import { ProjectCalendarsService } from '../../src/project-calendars/project-calendars.service';
import { AutoSchedulingService } from '../../src/scheduling/auto-scheduling.service';
import { BusinessCalendarService } from '../../src/scheduling/business-calendar.service';
import { DependencyValidatorService } from '../../src/scheduling/dependency-validator.service';
import { ManualSchedulingService } from '../../src/scheduling/manual-scheduling.service';
import { TaskRollupService } from '../../src/tasks/task-rollup.service';
import { TasksService } from '../../src/tasks/tasks.service';

describe('ManualSchedulingService', () => {
  const taskRepository = new InMemoryTaskRepository();
  const tasksService = new TasksService(taskRepository);
  const dependencyValidator = new DependencyValidatorService(tasksService);
  const dependencyRepository = new InMemoryDependencyRepository();
  const dependenciesService = new DependenciesService(dependencyValidator, dependencyRepository);
  const calendarsService = new ProjectCalendarsService();
  const businessCalendarService = new BusinessCalendarService();
  const taskRollupService = new TaskRollupService();
  const autoSchedulingService = new AutoSchedulingService(
    tasksService,
    dependenciesService,
    calendarsService,
    businessCalendarService,
    taskRollupService,
  );
  const service = new ManualSchedulingService(tasksService, dependenciesService, autoSchedulingService);

  it('updates task dates and returns warnings', async () => {
    const predecessor = await tasksService.create('project_seed_1', { name: 'Predecessor' }, 0, 0);
    predecessor.endDate = '2026-03-20T00:00:00.000Z';
    const successor = await tasksService.create('project_seed_1', { name: 'Successor' }, 0, 1);
    await dependenciesService.create('project_seed_1', {
      predecessorTaskId: predecessor.id,
      successorTaskId: successor.id,
      type: 'FS',
      lagDays: 0,
    });

    const updated = await service.updateTaskDates(successor.id, {
      startDate: '2026-03-18T00:00:00.000Z',
      endDate: '2026-03-25T00:00:00.000Z',
    });
    expect(updated.task.startDate).toBe('2026-03-18T00:00:00.000Z');
    expect(updated.task.endDate).toBe('2026-03-25T00:00:00.000Z');
    expect(updated.task.isManuallyScheduled).toBe(true);

    const warned = await service.updateTaskDates(successor.id, {
      startDate: '2026-03-19T00:00:00.000Z',
    });
    expect(warned.warnings).toHaveLength(1);
    expect(warned.warnings[0].code).toBe('FS_CONFLICT');

    const preserved = await service.updateTaskDates(successor.id, {
      startDate: '2026-03-21T00:00:00.000Z',
      endDate: '2026-03-27T00:00:00.000Z',
    });
    expect(preserved.task.startDate).toBe('2026-03-21T00:00:00.000Z');
    expect(preserved.task.endDate).toBe('2026-03-27T00:00:00.000Z');
  });

  it('recalculates downstream successors after a predecessor is moved', async () => {
    const summary = await tasksService.create('project_seed_2', { name: 'Phase 1', type: 'SUMMARY' }, 0, 0);
    const predecessor = await tasksService.create('project_seed_2', { name: 'Task A', durationDays: 2 }, 1, 0);
    predecessor.parentTaskId = summary.id;
    predecessor.startDate = '2026-03-17T00:00:00.000Z';
    predecessor.endDate = '2026-03-18T00:00:00.000Z';
    await tasksService.save(predecessor);

    const successor = await tasksService.create('project_seed_2', { name: 'Task B', durationDays: 2 }, 1, 1);
    successor.parentTaskId = summary.id;
    successor.startDate = '2026-03-19T00:00:00.000Z';
    successor.endDate = '2026-03-20T00:00:00.000Z';
    await tasksService.save(successor);

    await dependenciesService.create('project_seed_2', {
      predecessorTaskId: predecessor.id,
      successorTaskId: successor.id,
      type: 'FS',
      lagDays: 0,
    });

    const updated = await service.updateTaskDates(predecessor.id, {
      startDate: '2026-03-24T00:00:00.000Z',
      endDate: '2026-03-25T00:00:00.000Z',
    });

    const refreshedSuccessor = await tasksService.findById(successor.id);
    const refreshedSummary = await tasksService.findById(summary.id);

    expect(updated.changes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          taskId: successor.id,
          nextStartDate: '2026-03-26T00:00:00.000Z',
          nextEndDate: '2026-03-27T00:00:00.000Z',
        }),
      ]),
    );
    expect(refreshedSuccessor.startDate).toBe('2026-03-26T00:00:00.000Z');
    expect(refreshedSuccessor.endDate).toBe('2026-03-27T00:00:00.000Z');
    expect(refreshedSummary.startDate).toBe('2026-03-24T00:00:00.000Z');
    expect(refreshedSummary.endDate).toBe('2026-03-27T00:00:00.000Z');
  });
});
