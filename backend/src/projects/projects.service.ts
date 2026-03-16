import { Injectable, NotFoundException } from '@nestjs/common';
import { createId } from '../common/create-id';
import { ProjectMembersService } from '../project-members/project-members.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectRecord } from './project.types';

@Injectable()
export class ProjectsService {
  private readonly projects: ProjectRecord[] = [
    {
      id: 'project_seed_1',
      name: 'Platform Rollout',
      code: 'PLATFORM',
      description: 'Seed project for initial development and membership checks.',
      archivedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  constructor(private readonly projectMembersService: ProjectMembersService) {}

  listVisibleProjects(actorUserId: string) {
    const systemPermissions = this.projectMembersService.getActorSystemPermissions(actorUserId);

    if (systemPermissions.includes('projects.read.all')) {
      return this.projects.filter((project) => !project.archivedAt);
    }

    return this.projects.filter(
      (project) => !project.archivedAt && this.projectMembersService.canAccessProject(project.id, actorUserId),
    );
  }

  createProject(actorUserId: string, dto: CreateProjectDto) {
    this.projectMembersService.assertSystemPermission(actorUserId, 'projects.create');

    const project: ProjectRecord = {
      id: createId('project'),
      name: dto.name,
      code: dto.code,
      description: dto.description,
      archivedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.projects.push(project);
    this.projectMembersService.addMember(project.id, actorUserId, {
      userId: actorUserId,
      role: 'PROJECT_ADMIN',
    });
    return project;
  }

  getProjectRecord(projectId: string) {
    const project = this.projects.find((item) => item.id === projectId);
    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  getProject(actorUserId: string, projectId: string) {
    this.projectMembersService.assertCanAccessProject(projectId, actorUserId);
    return this.getProjectRecord(projectId);
  }

  updateProject(actorUserId: string, projectId: string, dto: UpdateProjectDto) {
    this.projectMembersService.assertProjectPermission(projectId, actorUserId, 'project.update');

    const project = this.getProjectRecord(projectId);
    project.name = dto.name ?? project.name;
    project.description = dto.description ?? project.description;
    project.updatedAt = new Date().toISOString();
    return project;
  }
}
