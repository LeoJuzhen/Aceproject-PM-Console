import { Injectable } from '@nestjs/common';
import { createId } from '../common/create-id';
import { TaskRepository } from './task.repository';
import { TaskRecord } from '../tasks/task.types';
import { CreateTaskDto } from '../tasks/dto/create-task.dto';

@Injectable()
export class InMemoryTaskRepository extends TaskRepository {
  private readonly tasks: TaskRecord[] = [
    { id: 'task_a', projectId: 'project_seed_1', parentTaskId: null, milestoneId: null, wbsCode: '1', name: '项目启动', description: '项目初始阶段与立项准备', type: 'SUMMARY', status: 'IN_PROGRESS', priority: 'HIGH', startDate: '2026-03-10T00:00:00.000Z', endDate: '2026-03-14T00:00:00.000Z', durationDays: 5, progressPercent: 60, estimatedHours: 40, actualHours: null, isManuallyScheduled: true, sortOrder: 0, depth: 0, createdAt: '2026-03-10T00:00:00.000Z', updatedAt: '2026-03-10T00:00:00.000Z' },
    { id: 'task_b', projectId: 'project_seed_1', parentTaskId: 'task_a', milestoneId: 'milestone_1', wbsCode: '1.1', name: '需求评审', description: '整理并评审首轮需求', type: 'STANDARD', status: 'COMPLETED', priority: 'MEDIUM', startDate: '2026-03-10T00:00:00.000Z', endDate: '2026-03-11T00:00:00.000Z', durationDays: 2, progressPercent: 100, estimatedHours: 16, actualHours: null, isManuallyScheduled: true, sortOrder: 0, depth: 1, createdAt: '2026-03-10T00:00:00.000Z', updatedAt: '2026-03-11T00:00:00.000Z' },
    { id: 'task_c', projectId: 'project_seed_1', parentTaskId: 'task_a', milestoneId: null, wbsCode: '1.2', name: '技术方案', description: '完成技术设计与方案确认', type: 'STANDARD', status: 'IN_PROGRESS', priority: 'HIGH', startDate: '2026-03-12T00:00:00.000Z', endDate: '2026-03-14T00:00:00.000Z', durationDays: 3, progressPercent: 40, estimatedHours: 24, actualHours: null, isManuallyScheduled: true, sortOrder: 1, depth: 1, createdAt: '2026-03-10T00:00:00.000Z', updatedAt: '2026-03-12T00:00:00.000Z' },
    { id: 'task_d', projectId: 'project_seed_1', parentTaskId: null, milestoneId: 'milestone_2', wbsCode: '2', name: '开发冲刺', description: '主要开发阶段', type: 'STANDARD', status: 'IN_PROGRESS', priority: 'CRITICAL', startDate: '2026-03-17T00:00:00.000Z', endDate: '2026-03-28T00:00:00.000Z', durationDays: 10, progressPercent: 20, estimatedHours: 80, actualHours: null, isManuallyScheduled: false, sortOrder: 1, depth: 0, createdAt: '2026-03-12T00:00:00.000Z', updatedAt: '2026-03-12T00:00:00.000Z' },
    { id: 'task_e', projectId: 'project_seed_1', parentTaskId: null, milestoneId: 'milestone_3', wbsCode: '3', name: 'UAT 验收', description: '验收与上线准备', type: 'MILESTONE', status: 'NOT_STARTED', priority: 'HIGH', startDate: '2026-04-20T00:00:00.000Z', endDate: '2026-04-20T00:00:00.000Z', durationDays: 1, progressPercent: 0, estimatedHours: 8, actualHours: null, isManuallyScheduled: false, sortOrder: 2, depth: 0, createdAt: '2026-03-12T00:00:00.000Z', updatedAt: '2026-03-12T00:00:00.000Z' },
  ];

  async create(projectId: string, dto: CreateTaskDto, depth: number, sortOrder: number): Promise<TaskRecord> {
    const task: TaskRecord = {
      id: createId('task'), projectId, parentTaskId: dto.parentTaskId ?? null, milestoneId: null, wbsCode: null,
      name: dto.name, description: dto.description, type: dto.type ?? 'STANDARD', status: 'NOT_STARTED',
      priority: dto.priority ?? 'MEDIUM', startDate: null, endDate: null, durationDays: dto.durationDays ?? null,
      progressPercent: 0, estimatedHours: null, actualHours: null, isManuallyScheduled: false, sortOrder, depth,
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    this.tasks.push(task);
    return task;
  }

  async findById(taskId: string): Promise<TaskRecord | undefined> {
    return this.tasks.find((item) => item.id === taskId);
  }

  async listByProject(projectId: string): Promise<TaskRecord[]> {
    return this.tasks
      .filter((task) => task.projectId === projectId)
      .sort((left, right) => left.sortOrder - right.sortOrder || left.depth - right.depth);
  }

  async save(task: TaskRecord): Promise<TaskRecord> {
    const index = this.tasks.findIndex((item) => item.id === task.id);
    if (index >= 0) {
      this.tasks[index] = task;
    } else {
      this.tasks.push(task);
    }
    return task;
  }
}
