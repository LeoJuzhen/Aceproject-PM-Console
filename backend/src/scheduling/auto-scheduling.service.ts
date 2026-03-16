import { Injectable } from '@nestjs/common';
import { DependenciesService } from '../dependencies/dependencies.service';
import { ProjectCalendarsService } from '../project-calendars/project-calendars.service';
import { TaskRollupService } from '../tasks/task-rollup.service';
import { TaskRecord } from '../tasks/task.types';
import { TasksService } from '../tasks/tasks.service';
import { BusinessCalendarService } from './business-calendar.service';

export type ScheduleWarning = {
  code: string;
  message: string;
  taskId?: string;
};

export type ScheduleChange = {
  taskId: string;
  previousStartDate: string | null;
  previousEndDate: string | null;
  nextStartDate: string | null;
  nextEndDate: string | null;
};

export type AutoScheduleResult = {
  changes: ScheduleChange[];
  warnings: ScheduleWarning[];
};

type ScheduleContext = {
  calendar: {
    id: string;
    projectId: string;
    workdayStartHour: number;
    workdayEndHour: number;
    workingDays: string[];
    holidays: string[];
  };
  tasks: TaskRecord[];
  dependencies: Awaited<ReturnType<DependenciesService['listByProject']>>;
};

@Injectable()
export class AutoSchedulingService {
  constructor(
    private readonly tasksService: TasksService,
    private readonly dependenciesService: DependenciesService,
    private readonly projectCalendarsService: ProjectCalendarsService,
    private readonly businessCalendarService: BusinessCalendarService,
    private readonly taskRollupService: TaskRollupService,
  ) {}

  async recalculate(projectId: string): Promise<AutoScheduleResult> {
    const context = await this.loadContext(projectId);
    return this.recalculateTasks(projectId, context, new Set(context.tasks.map((task) => task.id)));
  }

  async recalculateImpacted(projectId: string, changedTaskId: string): Promise<AutoScheduleResult> {
    const context = await this.loadContext(projectId);
    const impactedTaskIds = this.collectImpactedTaskIds(changedTaskId, context.dependencies);
    return this.recalculateTasks(projectId, context, impactedTaskIds);
  }

  private async loadContext(projectId: string): Promise<ScheduleContext> {
    const calendar =
      this.projectCalendarsService.getByProject(projectId) ?? {
        id: `calendar_${projectId}`,
        projectId,
        workdayStartHour: 9,
        workdayEndHour: 18,
        workingDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
        holidays: [],
      };

    return {
      calendar,
      tasks: await this.tasksService.listByProject(projectId),
      dependencies: await this.dependenciesService.listByProject(projectId),
    };
  }

  private collectImpactedTaskIds(
    changedTaskId: string,
    dependencies: Awaited<ReturnType<DependenciesService['listByProject']>>,
  ) {
    const impactedTaskIds = new Set<string>();
    const queue = [changedTaskId];

    while (queue.length > 0) {
      const currentTaskId = queue.shift();
      if (!currentTaskId) {
        continue;
      }

      for (const dependency of dependencies) {
        if (dependency.predecessorTaskId !== currentTaskId || impactedTaskIds.has(dependency.successorTaskId)) {
          continue;
        }

        impactedTaskIds.add(dependency.successorTaskId);
        queue.push(dependency.successorTaskId);
      }
    }

    return impactedTaskIds;
  }

  private async recalculateTasks(
    projectId: string,
    context: ScheduleContext,
    targetTaskIds: Set<string>,
  ): Promise<AutoScheduleResult> {
    const changes: ScheduleChange[] = [];
    const warnings: ScheduleWarning[] = [];
    const sortedTasks = [...context.tasks].sort((left, right) => left.depth - right.depth || left.sortOrder - right.sortOrder);

    for (const task of sortedTasks) {
      if (!targetTaskIds.has(task.id) || task.type === 'SUMMARY') {
        continue;
      }

      const incoming = context.dependencies.filter((dependency) => dependency.successorTaskId === task.id);
      if (incoming.length === 0) {
        continue;
      }

      let nextStartDate = task.startDate ? new Date(task.startDate) : null;

      for (const dependency of incoming) {
        const predecessor = context.tasks.find((candidate) => candidate.id === dependency.predecessorTaskId)
          ?? await this.tasksService.findById(dependency.predecessorTaskId);

        if (!predecessor.startDate && !predecessor.endDate) {
          warnings.push({
            code: 'MISSING_PREDECESSOR_DATES',
            message: 'Predecessor has no schedule and cannot drive successor dates.',
            taskId: predecessor.id,
          });
          continue;
        }

        const candidate = this.calculateStartFromDependency(predecessor, dependency.type, dependency.lagDays, context.calendar);
        if (!nextStartDate || candidate > nextStartDate) {
          nextStartDate = candidate;
        }
      }

      if (!nextStartDate) {
        continue;
      }

      const durationDays = task.durationDays ?? this.inferDurationDays(task);
      const normalizedStart = this.businessCalendarService.nextWorkingDate(nextStartDate, context.calendar);
      const normalizedEnd = this.businessCalendarService.addWorkingDays(normalizedStart, durationDays, context.calendar);

      if (task.startDate !== normalizedStart.toISOString() || task.endDate !== normalizedEnd.toISOString()) {
        changes.push({
          taskId: task.id,
          previousStartDate: task.startDate,
          previousEndDate: task.endDate,
          nextStartDate: normalizedStart.toISOString(),
          nextEndDate: normalizedEnd.toISOString(),
        });

        task.startDate = normalizedStart.toISOString();
        task.endDate = normalizedEnd.toISOString();
        await this.tasksService.save(task);
      }
    }

    await this.rollupSummaryTasks(projectId);
    return { changes, warnings };
  }

  private calculateStartFromDependency(
    predecessor: TaskRecord,
    type: 'FS' | 'SS' | 'FF' | 'SF',
    lagDays: number,
    calendar: { workingDays: string[]; holidays: string[] },
  ): Date {
    const referenceDate =
      type === 'SS' || type === 'SF'
        ? new Date(predecessor.startDate ?? predecessor.endDate ?? new Date().toISOString())
        : new Date(predecessor.endDate ?? predecessor.startDate ?? new Date().toISOString());

    const offsetDays = type === 'SS' ? lagDays : lagDays + 1;
    const candidate = new Date(referenceDate.toISOString());
    candidate.setUTCDate(candidate.getUTCDate() + offsetDays);

    return this.businessCalendarService.nextWorkingDate(candidate, calendar);
  }

  private inferDurationDays(task: TaskRecord): number {
    if (task.startDate && task.endDate) {
      const diff = new Date(task.endDate).getTime() - new Date(task.startDate).getTime();
      return Math.max(Math.round(diff / 86400000) + 1, 1);
    }

    return 1;
  }

  private async rollupSummaryTasks(projectId: string) {
    const tasks = await this.tasksService.listByProject(projectId);
    const summaryTasks = [...tasks].filter((task) => task.type === 'SUMMARY').sort((left, right) => right.depth - left.depth);

    for (const summaryTask of summaryTasks) {
      const children = tasks.filter((task) => task.parentTaskId === summaryTask.id);
      const rollup = this.taskRollupService.calculate(children);
      summaryTask.startDate = rollup.startDate;
      summaryTask.endDate = rollup.endDate;
      summaryTask.progressPercent = rollup.progressPercent;
      await this.tasksService.save(summaryTask);
    }
  }
}
