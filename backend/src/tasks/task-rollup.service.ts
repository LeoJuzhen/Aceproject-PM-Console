import { Injectable } from '@nestjs/common';
import { TaskRecord } from './task.types';

type RollupResult = {
  startDate: string | null;
  endDate: string | null;
  progressPercent: number;
  completedMilestones: number;
  totalMilestones: number;
};

@Injectable()
export class TaskRollupService {
  calculate(children: Array<Pick<TaskRecord, 'startDate' | 'endDate' | 'progressPercent' | 'type' | 'status'>>): RollupResult {
    if (children.length === 0) {
      return {
        startDate: null,
        endDate: null,
        progressPercent: 0,
        completedMilestones: 0,
        totalMilestones: 0,
      };
    }

    const startDates = children.map((task) => task.startDate).filter(Boolean) as string[];
    const endDates = children.map((task) => task.endDate).filter(Boolean) as string[];
    const totalProgress = children.reduce((sum, task) => sum + task.progressPercent, 0);
    const milestoneTasks = children.filter((task) => task.type === 'MILESTONE');
    const completedMilestones = milestoneTasks.filter((task) => task.status === 'COMPLETED').length;

    return {
      startDate: startDates.length > 0 ? startDates.sort()[0] : null,
      endDate: endDates.length > 0 ? endDates.sort()[endDates.length - 1] : null,
      progressPercent: Math.round(totalProgress / children.length),
      completedMilestones,
      totalMilestones: milestoneTasks.length,
    };
  }
}
