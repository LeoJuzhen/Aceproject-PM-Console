import { Body, Controller, Get, Headers, Param, Post, UnauthorizedException } from '@nestjs/common';
import { CreateTaskCommentDto } from './dto/create-task-comment.dto';
import { TaskCommentsService } from './task-comments.service';

@Controller('projects/:projectId/tasks/:taskId/comments')
export class TaskCommentsController {
  constructor(private readonly taskCommentsService: TaskCommentsService) {}

  @Get()
  async listComments(@Param('projectId') projectId: string, @Param('taskId') taskId: string) {
    return this.taskCommentsService.listByTask(projectId, taskId);
  }

  @Post()
  async createComment(
    @Headers('x-user-id') userId: string | undefined,
    @Param('projectId') projectId: string,
    @Param('taskId') taskId: string,
    @Body() dto: CreateTaskCommentDto,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.taskCommentsService.create(projectId, taskId, userId, dto);
  }
}
