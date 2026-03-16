export type ProjectScheduleMode = 'MANUAL' | 'AUTOMATIC';

export type ProjectSettingRecord = {
  id: string;
  projectId: string;
  scheduleMode: ProjectScheduleMode;
  criticalPathEnabled: boolean;
  createdAt: string;
  updatedAt: string;
};
