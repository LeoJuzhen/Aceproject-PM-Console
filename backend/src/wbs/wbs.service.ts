import { BadRequestException, Inject, Injectable, forwardRef } from '@nestjs/common';
import { ProjectMembersService } from '../project-members/project-members.service';
import { CreateTaskDto } from '../tasks/dto/create-task.dto';
import { TaskRecord, WbsNode } from '../tasks/task.types';
import { TasksService } from '../tasks/tasks.service';

@Injectable()
export class WbsService {
  constructor(
    @Inject(forwardRef(() => TasksService))
    private readonly tasksService: TasksService,
    private readonly projectMembersService: ProjectMembersService,
  ) {}

  async createTask(projectId: string, actorUserId: string, dto: CreateTaskDto): Promise<TaskRecord> {
    this.projectMembersService.assertProjectPermission(projectId, actorUserId, 'project.wbs.edit');

    const parentTask = dto.parentTaskId ? await this.tasksService.findById(dto.parentTaskId) : null;

    if (parentTask && parentTask.projectId !== projectId) {
      throw new BadRequestException('Parent task must belong to the same project');
    }

    const siblingParentId = dto.parentTaskId ?? null;
    const siblingCount = (await this.tasksService.listChildren(projectId, siblingParentId)).length;
    const depth = parentTask ? parentTask.depth + 1 : 0;

    return this.tasksService.create(projectId, dto, depth, siblingCount);
  }

  async getTree(projectId: string, actorUserId: string): Promise<WbsNode[]> {
    this.projectMembersService.assertProjectPermission(projectId, actorUserId, 'project.wbs.read');

    const tasks = await this.tasksService.listByProject(projectId);
    const nodeMap = new Map<string, WbsNode>();

    tasks.forEach((task) => {
      nodeMap.set(task.id, { ...task, children: [] });
    });

    const roots: WbsNode[] = [];

    tasks.forEach((task) => {
      const node = nodeMap.get(task.id)!;
      if (task.parentTaskId) {
        const parent = nodeMap.get(task.parentTaskId);
        if (parent) {
          parent.children.push(node);
        }
      } else {
        roots.push(node);
      }
    });

    return roots;
  }
}
