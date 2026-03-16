import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get()
  listProjects(@Headers('x-user-id') userId: string | undefined) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.projectsService.listVisibleProjects(userId);
  }

  @Post()
  createProject(@Headers('x-user-id') userId: string | undefined, @Body() dto: CreateProjectDto) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.projectsService.createProject(userId, dto);
  }

  @Get(':projectId')
  getProject(
    @Headers('x-user-id') userId: string | undefined,
    @Param('projectId') projectId: string,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.projectsService.getProject(userId, projectId);
  }

  @Patch(':projectId')
  updateProject(
    @Headers('x-user-id') userId: string | undefined,
    @Param('projectId') projectId: string,
    @Body() dto: UpdateProjectDto,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.projectsService.updateProject(userId, projectId, dto);
  }
}
