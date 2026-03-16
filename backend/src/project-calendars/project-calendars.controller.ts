import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { ProjectCalendarsService } from './project-calendars.service';
import { UpdateProjectCalendarDto } from './update-project-calendar.dto';

@Controller('projects/:projectId/calendar')
export class ProjectCalendarsController {
  constructor(private readonly projectCalendarsService: ProjectCalendarsService) {}

  @Get()
  getCalendar(@Param('projectId') projectId: string) {
    return this.projectCalendarsService.getByProject(projectId);
  }

  @Patch()
  updateCalendar(@Param('projectId') projectId: string, @Body() dto: UpdateProjectCalendarDto) {
    return this.projectCalendarsService.upsert(projectId, dto);
  }
}
