import { PrismaClient, ProjectRole, ProjectScheduleMode, SystemRole, TaskPriority, TaskStatus, TaskType, DependencyType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.taskComment.deleteMany();
  await prisma.taskDependency.deleteMany();
  await prisma.taskAssignee.deleteMany();
  await prisma.taskActivityLog.deleteMany();
  await prisma.task.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.calendarHoliday.deleteMany();
  await prisma.projectCalendar.deleteMany();
  await prisma.projectSetting.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.createMany({
    data: [
      { id: 'user_admin_1', email: 'admin@company.com', name: 'Admin', passwordHash: 'Password123!', systemRole: SystemRole.SYSTEM_ADMIN },
      { id: 'user_emma_1', email: 'emma@company.com', name: 'Emma', passwordHash: 'Password123!', systemRole: SystemRole.EMPLOYEE },
      { id: 'user_leo_1', email: 'leo@company.com', name: 'Leo', passwordHash: 'Password123!', systemRole: SystemRole.EMPLOYEE },
    ],
  });

  await prisma.project.create({ data: { id: 'project_seed_1', name: 'Platform Rollout', code: 'PLATFORM', description: 'Seed project for internal PM workflow validation.' } });

  await prisma.projectMember.createMany({
    data: [
      { id: 'membership_seed_admin', projectId: 'project_seed_1', userId: 'user_admin_1', role: ProjectRole.PROJECT_ADMIN },
      { id: 'membership_seed_emma', projectId: 'project_seed_1', userId: 'user_emma_1', role: ProjectRole.PROJECT_MANAGER },
      { id: 'membership_seed_leo', projectId: 'project_seed_1', userId: 'user_leo_1', role: ProjectRole.PROJECT_MEMBER },
    ],
  });

  await prisma.projectSetting.create({ data: { id: 'project_setting_seed_1', projectId: 'project_seed_1', scheduleMode: ProjectScheduleMode.MANUAL, criticalPathEnabled: true } });

  await prisma.projectCalendar.create({
    data: {
      id: 'calendar_seed_1',
      projectId: 'project_seed_1',
      workdayStartHour: 9,
      workdayEndHour: 18,
      workingDays: 'MON,TUE,WED,THU,FRI',
      holidays: {
        create: [
          { id: 'holiday_seed_1', name: 'Labor Day', date: new Date('2026-05-01T00:00:00.000Z') },
          { id: 'holiday_seed_2', name: 'National Day', date: new Date('2026-10-01T00:00:00.000Z') },
        ],
      },
    },
  });

  await prisma.milestone.createMany({
    data: [
      { id: 'milestone_1', projectId: 'project_seed_1', name: 'PR', dueDate: new Date('2026-03-20T00:00:00.000Z'), completedAt: new Date('2026-03-19T00:00:00.000Z') },
      { id: 'milestone_2', projectId: 'project_seed_1', name: '100P回归', dueDate: new Date('2026-04-10T00:00:00.000Z') },
      { id: 'milestone_3', projectId: 'project_seed_1', name: '95P回归', dueDate: new Date('2026-04-20T00:00:00.000Z') },
    ],
  });

  await prisma.task.createMany({
    data: [
      { id: 'task_a', projectId: 'project_seed_1', parentTaskId: null, milestoneId: null, wbsCode: '1', name: '项目启动', description: '项目初始阶段与立项准备', type: TaskType.SUMMARY, status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH, startDate: new Date('2026-03-10T00:00:00.000Z'), endDate: new Date('2026-03-14T00:00:00.000Z'), durationDays: 5, progressPercent: 60, estimatedHours: 40, isManuallyScheduled: true, sortOrder: 0, depth: 0 },
      { id: 'task_b', projectId: 'project_seed_1', parentTaskId: 'task_a', milestoneId: 'milestone_1', wbsCode: '1.1', name: '需求评审', description: '整理并评审首轮需求', type: TaskType.STANDARD, status: TaskStatus.COMPLETED, priority: TaskPriority.MEDIUM, startDate: new Date('2026-03-10T00:00:00.000Z'), endDate: new Date('2026-03-11T00:00:00.000Z'), durationDays: 2, progressPercent: 100, estimatedHours: 16, isManuallyScheduled: true, sortOrder: 0, depth: 1 },
      { id: 'task_c', projectId: 'project_seed_1', parentTaskId: 'task_a', milestoneId: null, wbsCode: '1.2', name: '技术方案', description: '完成技术设计与方案确认', type: TaskType.STANDARD, status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH, startDate: new Date('2026-03-12T00:00:00.000Z'), endDate: new Date('2026-03-14T00:00:00.000Z'), durationDays: 3, progressPercent: 40, estimatedHours: 24, isManuallyScheduled: true, sortOrder: 1, depth: 1 },
      { id: 'task_d', projectId: 'project_seed_1', parentTaskId: null, milestoneId: 'milestone_2', wbsCode: '2', name: '开发冲刺', description: '主要开发阶段', type: TaskType.STANDARD, status: TaskStatus.IN_PROGRESS, priority: TaskPriority.CRITICAL, startDate: new Date('2026-03-17T00:00:00.000Z'), endDate: new Date('2026-03-28T00:00:00.000Z'), durationDays: 10, progressPercent: 20, estimatedHours: 80, isManuallyScheduled: false, sortOrder: 1, depth: 0 },
      { id: 'task_e', projectId: 'project_seed_1', parentTaskId: null, milestoneId: 'milestone_3', wbsCode: '3', name: 'UAT 验收', description: '验收与上线准备', type: TaskType.MILESTONE, status: TaskStatus.NOT_STARTED, priority: TaskPriority.HIGH, startDate: new Date('2026-04-20T00:00:00.000Z'), endDate: new Date('2026-04-20T00:00:00.000Z'), durationDays: 1, progressPercent: 0, estimatedHours: 8, isManuallyScheduled: false, sortOrder: 2, depth: 0 },
    ],
  });

  await prisma.taskDependency.createMany({
    data: [
      { id: 'dep_1', predecessorTaskId: 'task_a', successorTaskId: 'task_d', type: DependencyType.FS, lagDays: 0 },
      { id: 'dep_2', predecessorTaskId: 'task_d', successorTaskId: 'task_e', type: DependencyType.FS, lagDays: 0 },
    ],
  });

  await prisma.taskActivityLog.createMany({
    data: [
      { id: 'activity_1', projectId: 'project_seed_1', actorId: 'user_admin_1', action: 'PROJECT_CREATED' },
      { id: 'activity_2', projectId: 'project_seed_1', taskId: 'task_d', actorId: 'user_admin_1', action: 'TASK_UPDATED', payload: { field: 'progressPercent', value: 20 } as any },
      { id: 'activity_3', projectId: 'project_seed_1', actorId: 'user_admin_1', action: 'SCHEDULE_MODE_CHANGED', payload: { scheduleMode: 'MANUAL' } as any },
    ],
  });

  await prisma.taskComment.createMany({
    data: [
      { id: 'comment_1', projectId: 'project_seed_1', taskId: 'task_d', authorId: 'user_admin_1', content: '开发冲刺开始后请每天更新进度。' },
      { id: 'comment_2', projectId: 'project_seed_1', taskId: 'task_c', authorId: 'user_emma_1', content: '技术方案评审通过后同步更新里程碑。' },
    ],
  });

  console.log('Prisma seed completed.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
