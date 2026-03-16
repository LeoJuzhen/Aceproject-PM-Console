import { Injectable } from '@nestjs/common';
import { ProjectCalendarRecord } from './project-calendar.types';
import { UpdateProjectCalendarDto } from './update-project-calendar.dto';

@Injectable()
export class ProjectCalendarsService {
  private readonly calendars: ProjectCalendarRecord[] = [
    {
      id: 'calendar_seed_1',
      projectId: 'project_seed_1',
      workdayStartHour: 9,
      workdayEndHour: 18,
      workingDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
      holidays: ['2026-05-01'],
    },
  ];

  getByProject(projectId: string): ProjectCalendarRecord | undefined {
    return this.calendars.find((calendar) => calendar.projectId === projectId);
  }

  upsert(projectId: string, dto: UpdateProjectCalendarDto) {
    const existing = this.getByProject(projectId);
    if (existing) {
      existing.workdayStartHour = dto.workdayStartHour ?? existing.workdayStartHour;
      existing.workdayEndHour = dto.workdayEndHour ?? existing.workdayEndHour;
      existing.workingDays = dto.workingDays ?? existing.workingDays;
      existing.holidays = dto.holidays ?? existing.holidays;
      return existing;
    }

    const calendar: ProjectCalendarRecord = {
      id: `calendar_${projectId}`,
      projectId,
      workdayStartHour: dto.workdayStartHour ?? 9,
      workdayEndHour: dto.workdayEndHour ?? 18,
      workingDays: dto.workingDays ?? ['MON', 'TUE', 'WED', 'THU', 'FRI'],
      holidays: dto.holidays ?? [],
    };

    this.calendars.push(calendar);
    return calendar;
  }
}
