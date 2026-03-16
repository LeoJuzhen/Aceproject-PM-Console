import {
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { ProjectMembersService } from '../../project-members/project-members.service';

@Injectable()
export class ProjectScopeGuard implements CanActivate {
  constructor(private readonly projectMembersService: ProjectMembersService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | undefined>;
      params: Record<string, string | undefined>;
    }>();

    const userId = request.headers['x-user-id'];
    const projectId = request.params.projectId ?? request.params.id;

    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    if (!projectId) {
      return true;
    }

    this.projectMembersService.assertCanAccessProject(projectId, userId);
    return true;
  }
}
