import { Injectable } from '@nestjs/common';
import { createId } from '../common/create-id';
import { ProjectMembersService } from '../project-members/project-members.service';
import { AutoSchedulingService } from '../scheduling/auto-scheduling.service';
import { ProjectSettingRecord } from './project-setting.types';
import { UpdateProjectSettingsDto } from './update-project-settings.dto';

@Injectable()
export class ProjectSettingsService {
  private readonly settings: ProjectSettingRecord[] = [
    {
      id: 'project_setting_seed_1',
      projectId: 'project_seed_1',
      scheduleMode: 'MANUAL',
      criticalPathEnabled: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  constructor(
    private readonly autoSchedulingService: AutoSchedulingService,
    private readonly projectMembersService: ProjectMembersService,
  ) {}

  getByProject(projectId: string, actorUserId: string): ProjectSettingRecord {
    this.projectMembersService.assertProjectPermission(projectId, actorUserId, 'project.settings.read');

    const existing = this.settings.find((item) => item.projectId === projectId);
    if (existing) {
      return existing;
    }

    const created: ProjectSettingRecord = {
      id: createId('project_setting'),
      projectId,
      scheduleMode: 'MANUAL',
      criticalPathEnabled: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.settings.push(created);
    return created;
  }

  async update(projectId: string, actorUserId: string, dto: UpdateProjectSettingsDto) {
    this.projectMembersService.assertProjectPermission(projectId, actorUserId, 'project.settings.update');

    const setting = this.settings.find((item) => item.projectId === projectId) ?? {
      id: createId('project_setting'),
      projectId,
      scheduleMode: 'MANUAL' as const,
      criticalPathEnabled: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (!this.settings.some((item) => item.projectId === projectId)) {
      this.settings.push(setting);
    }

    const previousMode = setting.scheduleMode;

    setting.scheduleMode = dto.scheduleMode ?? setting.scheduleMode;
    setting.criticalPathEnabled = dto.criticalPathEnabled ?? setting.criticalPathEnabled;
    setting.updatedAt = new Date().toISOString();

    const recalculation =
      previousMode !== 'AUTOMATIC' && setting.scheduleMode === 'AUTOMATIC'
        ? await this.autoSchedulingService.recalculate(projectId)
        : { changes: [], warnings: [] };

    return {
      setting,
      recalculation,
    };
  }
}
