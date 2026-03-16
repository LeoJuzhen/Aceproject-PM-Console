import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TaskRecord } from './task.types';
import { TaskRepository } from '../persistence/task.repository';

@Injectable()
export class TasksService {
  constructor(@Inject(TaskRepository) private readonly taskRepository: TaskRepository) {}

  async create(projectId: string, dto: CreateTaskDto, depth: number, sortOrder: number): Promise<TaskRecord> {
    return this.taskRepository.create(projectId, dto, depth, sortOrder);
  }

  async findById(taskId: string): Promise<TaskRecord> {
    const task = await this.taskRepository.findById(taskId);
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async listByProject(projectId: string): Promise<TaskRecord[]> {
    return this.taskRepository.listByProject(projectId);
  }

  async listChildren(projectId: string, parentTaskId: string | null): Promise<TaskRecord[]> {
    const tasks = await this.listByProject(projectId);
    return tasks.filter((task) => task.parentTaskId === parentTaskId);
  }

  async save(task: TaskRecord): Promise<TaskRecord> {
    task.updatedAt = new Date().toISOString();
    return this.taskRepository.save(task);
  }

  async update(taskId: string, dto: UpdateTaskDto): Promise<TaskRecord> {
    const task = await this.findById(taskId);
    task.name = dto.name ?? task.name;
    task.description = dto.description ?? task.description;
    task.status = dto.status ?? task.status;
    task.priority = dto.priority ?? task.priority;
    task.progressPercent = dto.progressPercent ?? task.progressPercent;
    return this.save(task);
  }
}
