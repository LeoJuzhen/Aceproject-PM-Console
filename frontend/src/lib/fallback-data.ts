import { DEFAULT_PROJECT_ID } from './api-client';

export const fallbackProjects = [
  { id: DEFAULT_PROJECT_ID, name: 'Platform Rollout', code: 'PLATFORM', description: '核心平台升级', archivedAt: null },
  { id: 'project_seed_2', name: 'Website Refresh', code: 'WEB', description: '官网焕新项目', archivedAt: null },
];

export const fallbackHealthReport = {
  projectId: DEFAULT_PROJECT_ID,
  overdueTaskRatio: 0.12,
  overdueTaskCount: 4,
  criticalPathDays: 18,
  criticalPathTaskIds: ['task_a', 'task_b', 'task_c'],
  milestoneSlippageCount: 1,
  resourceOverloadCount: 2,
  blockedTaskCount: 3,
  dependencyCount: 9,
};

export const fallbackGantt = {
  tasks: [
    { id: 'task_a', name: '项目启动', parentTaskId: null, startDate: '2026-03-10T00:00:00.000Z', endDate: '2026-03-14T00:00:00.000Z', progressPercent: 100, type: 'SUMMARY', status: 'COMPLETED' },
    { id: 'task_b', name: '需求评审', parentTaskId: 'task_a', startDate: '2026-03-17T00:00:00.000Z', endDate: '2026-03-20T00:00:00.000Z', progressPercent: 60, type: 'STANDARD', status: 'IN_PROGRESS' },
    { id: 'task_c', name: '开发冲刺', parentTaskId: 'task_a', startDate: '2026-03-23T00:00:00.000Z', endDate: '2026-04-04T00:00:00.000Z', progressPercent: 20, type: 'STANDARD', status: 'IN_PROGRESS' },
  ],
  dependencies: [
    { id: 'dep_1', projectId: DEFAULT_PROJECT_ID, predecessorTaskId: 'task_a', successorTaskId: 'task_b', type: 'FS', lagDays: 0 },
    { id: 'dep_2', projectId: DEFAULT_PROJECT_ID, predecessorTaskId: 'task_b', successorTaskId: 'task_c', type: 'FS', lagDays: 0 },
  ],
};

export const fallbackWbsTree = [
  {
    id: 'task_a',
    projectId: DEFAULT_PROJECT_ID,
    parentTaskId: null,
    milestoneId: null,
    wbsCode: '1',
    name: '项目启动',
    description: '项目初始阶段',
    type: 'SUMMARY',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    startDate: '2026-03-10T00:00:00.000Z',
    endDate: '2026-03-14T00:00:00.000Z',
    durationDays: 5,
    progressPercent: 60,
    estimatedHours: 40,
    actualHours: null,
    isManuallyScheduled: true,
    sortOrder: 0,
    depth: 0,
    createdAt: '2026-03-10T00:00:00.000Z',
    updatedAt: '2026-03-10T00:00:00.000Z',
    children: [
      {
        id: 'task_b',
        projectId: DEFAULT_PROJECT_ID,
        parentTaskId: 'task_a',
        milestoneId: null,
        wbsCode: '1.1',
        name: '需求梳理',
        description: '收集需求',
        type: 'STANDARD',
        status: 'COMPLETED',
        priority: 'MEDIUM',
        startDate: '2026-03-10T00:00:00.000Z',
        endDate: '2026-03-11T00:00:00.000Z',
        durationDays: 2,
        progressPercent: 100,
        estimatedHours: 16,
        actualHours: null,
        isManuallyScheduled: true,
        sortOrder: 0,
        depth: 1,
        createdAt: '2026-03-10T00:00:00.000Z',
        updatedAt: '2026-03-10T00:00:00.000Z',
        children: [],
      },
      {
        id: 'task_c',
        projectId: DEFAULT_PROJECT_ID,
        parentTaskId: 'task_a',
        milestoneId: null,
        wbsCode: '1.2',
        name: '技术方案',
        description: '技术设计评审',
        type: 'STANDARD',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        startDate: '2026-03-12T00:00:00.000Z',
        endDate: '2026-03-14T00:00:00.000Z',
        durationDays: 3,
        progressPercent: 40,
        estimatedHours: 24,
        actualHours: null,
        isManuallyScheduled: true,
        sortOrder: 1,
        depth: 1,
        createdAt: '2026-03-10T00:00:00.000Z',
        updatedAt: '2026-03-10T00:00:00.000Z',
        children: [],
      },
    ],
  },
];

export const fallbackProjectSettings = {
  id: 'project_setting_seed_1',
  projectId: DEFAULT_PROJECT_ID,
  scheduleMode: 'MANUAL',
  criticalPathEnabled: true,
  createdAt: '2026-03-10T00:00:00.000Z',
  updatedAt: '2026-03-10T00:00:00.000Z',
};

export const fallbackCalendar = {
  id: 'calendar_seed_1',
  projectId: DEFAULT_PROJECT_ID,
  workdayStartHour: 9,
  workdayEndHour: 18,
  workingDays: ['MON', 'TUE', 'WED', 'THU', 'FRI'],
  holidays: ['2026-05-01', '2026-10-01', '2026-10-02'],
};

export const fallbackMilestones = [
  { id: 'milestone_1', projectId: DEFAULT_PROJECT_ID, name: '需求冻结', dueDate: '2026-03-20T00:00:00.000Z', completedAt: '2026-03-19T00:00:00.000Z' },
  { id: 'milestone_2', projectId: DEFAULT_PROJECT_ID, name: '开发完成', dueDate: '2026-04-10T00:00:00.000Z', completedAt: null },
  { id: 'milestone_3', projectId: DEFAULT_PROJECT_ID, name: 'UAT 验收', dueDate: '2026-04-20T00:00:00.000Z', completedAt: null },
];

export const fallbackResourceLoad = [
  { userId: 'user_admin_1', userName: 'System Admin', period: '2026-W12', assignedHours: 48, capacityHours: 45, overloaded: true },
  { userId: 'user_emma_1', userName: 'Emma', period: '2026-W12', assignedHours: 32, capacityHours: 45, overloaded: false },
];

export const fallbackActivities = [
  { id: 'activity_1', projectId: DEFAULT_PROJECT_ID, actorId: 'user_admin_1', action: 'PROJECT_CREATED', createdAt: '2026-03-10T10:15:00.000Z' },
  { id: 'activity_2', projectId: DEFAULT_PROJECT_ID, actorId: 'user_admin_1', action: 'TASK_UPDATED', createdAt: '2026-03-10T12:00:00.000Z' },
];
