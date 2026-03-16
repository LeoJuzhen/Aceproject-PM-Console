export type ProjectCalendarRecord = {
  id: string;
  projectId: string;
  workdayStartHour: number;
  workdayEndHour: number;
  workingDays: string[];
  holidays: string[];
};
