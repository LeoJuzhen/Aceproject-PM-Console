import { Controller, Get, Param } from '@nestjs/common';
import { ReportsService } from './reports.service';

@Controller('projects/:projectId/reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('health')
  async getHealth(@Param('projectId') projectId: string) {
    return this.reportsService.getProjectHealth(projectId);
  }
}
