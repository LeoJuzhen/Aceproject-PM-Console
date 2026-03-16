import { Injectable } from '@nestjs/common';
import { AutoSchedulingService } from './auto-scheduling.service';
import { DependenciesService } from '../dependencies/dependencies.service';
import { TasksService } from '../tasks/tasks.service';
import { UpdateTaskDatesDto } from '../tasks/dto/update-task-dates.dto';

@Injectable()
export class ManualSchedulingService {
  constructor(
    private readonly tasksService: TasksService,
    private readonly dependenciesService: DependenciesService,
    private readonly autoSchedulingService: AutoSchedulingService,
  ) {}

  async updateTaskDates(taskId: string, dto: UpdateTaskDatesDto) {
    const task = await this.tasksService.findById(taskId);
    const nextStartDate = dto.startDate ?? task.startDate;
    const nextEndDate = dto.endDate ?? task.endDate;

    task.startDate = nextStartDate ?? null;
    task.endDate = nextEndDate ?? null;
    task.isManuallyScheduled = true;

    const warnings = (await Promise.all(
      (await this.dependenciesService.listAll())
        .filter((dependency) => dependency.successorTaskId === taskId && dependency.type === 'FS')
        .map(async (dependency) => {
          const predecessor = await this.tasksService.findById(dependency.predecessorTaskId);
          if (!predecessor.endDate || !task.startDate) {
            return [];
          }

          if (predecessor.endDate > task.startDate) {
            return [
              {
                code: 'FS_CONFLICT',
                message: 'Successor starts before predecessor finishes.',
                dependencyId: dependency.id,
              },
            ];
          }

          return [];
        }),
    )).flat();

    await this.tasksService.save(task);
    const recalculation = await this.autoSchedulingService.recalculateImpacted(task.projectId, taskId);

    return {
      task,
      warnings: [...warnings, ...recalculation.warnings],
      changes: recalculation.changes,
    };
  }
}
