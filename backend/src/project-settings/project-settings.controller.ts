import { Body, Controller, Get, Headers, Param, Patch, UnauthorizedException } from '@nestjs/common';
import { ProjectSettingsService } from './project-settings.service';
import { UpdateProjectSettingsDto } from './update-project-settings.dto';

@Controller('projects/:projectId/settings')
export class ProjectSettingsController {
  constructor(private readonly projectSettingsService: ProjectSettingsService) {}

  @Get()
  getSettings(
    @Param('projectId') projectId: string,
    @Headers('x-user-id') userId: string | undefined,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.projectSettingsService.getByProject(projectId, userId);
  }

  @Patch()
  async updateSettings(
    @Param('projectId') projectId: string,
    @Headers('x-user-id') userId: string | undefined,
    @Body() dto: UpdateProjectSettingsDto,
  ) {
    if (!userId) {
      throw new UnauthorizedException('Missing x-user-id header');
    }

    return this.projectSettingsService.update(projectId, userId, dto);
  }
}
