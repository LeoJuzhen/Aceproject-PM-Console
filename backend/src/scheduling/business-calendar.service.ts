import { Injectable } from '@nestjs/common';

type BusinessCalendarInput = {
  workingDays: string[];
  holidays: string[];
};

const dayMap = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

@Injectable()
export class BusinessCalendarService {
  isWorkingDay(date: Date, calendar: BusinessCalendarInput): boolean {
    const isoDate = date.toISOString().slice(0, 10);
    const dayCode = dayMap[date.getUTCDay()];

    return calendar.workingDays.includes(dayCode) && !calendar.holidays.includes(isoDate);
  }

  nextWorkingDate(startDate: Date, calendar: BusinessCalendarInput): Date {
    const cursor = new Date(startDate.toISOString());

    while (!this.isWorkingDay(cursor, calendar)) {
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    return cursor;
  }

  addWorkingDays(startDate: Date, durationDays: number, calendar: BusinessCalendarInput): Date {
    const cursor = this.nextWorkingDate(startDate, calendar);
    let counted = 1;

    while (counted < durationDays) {
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      if (this.isWorkingDay(cursor, calendar)) {
        counted += 1;
      }
    }

    return cursor;
  }

  countWorkingDays(startDate: Date, endDate: Date, calendar: BusinessCalendarInput): number {
    const cursor = new Date(startDate.toISOString());
    let count = 0;

    while (cursor <= endDate) {
      if (this.isWorkingDay(cursor, calendar)) {
        count += 1;
      }
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    return count;
  }
}
