import { TaskRecord } from '../tasks/task.types';
import { CreateTaskDto } from '../tasks/dto/create-task.dto';

export abstract class TaskRepository {
  abstract create(projectId: string, dto: CreateTaskDto, depth: number, sortOrder: number): Promise<TaskRecord>;
  abstract findById(taskId: string): Promise<TaskRecord | undefined>;
  abstract listByProject(projectId: string): Promise<TaskRecord[]>;
  abstract save(task: TaskRecord): Promise<TaskRecord>;
}
