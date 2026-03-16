import { Module } from '@nestjs/common';
import { ProjectCalendarsController } from './project-calendars.controller';
import { ProjectCalendarsService } from './project-calendars.service';

@Module({
  controllers: [ProjectCalendarsController],
  providers: [ProjectCalendarsService],
  exports: [ProjectCalendarsService],
})
export class ProjectCalendarsModule {}
