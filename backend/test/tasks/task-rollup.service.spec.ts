import { TaskRollupService } from '../../src/tasks/task-rollup.service';

describe('TaskRollupService', () => {
  const service = new TaskRollupService();

  it('rolls up parent schedule from children', () => {
    const result = service.calculate([
      {
        startDate: '2026-03-10T00:00:00.000Z',
        endDate: '2026-03-12T00:00:00.000Z',
        progressPercent: 25,
        type: 'STANDARD',
        status: 'IN_PROGRESS',
      },
      {
        startDate: '2026-03-09T00:00:00.000Z',
        endDate: '2026-03-20T00:00:00.000Z',
        progressPercent: 75,
        type: 'STANDARD',
        status: 'IN_PROGRESS',
      },
    ]);

    expect(result.startDate).toBe('2026-03-09T00:00:00.000Z');
    expect(result.endDate).toBe('2026-03-20T00:00:00.000Z');
  });

  it('rolls up parent progress from children', () => {
    const result = service.calculate([
      {
        startDate: null,
        endDate: null,
        progressPercent: 20,
        type: 'STANDARD',
        status: 'NOT_STARTED',
      },
      {
        startDate: null,
        endDate: null,
        progressPercent: 80,
        type: 'STANDARD',
        status: 'IN_PROGRESS',
      },
    ]);

    expect(result.progressPercent).toBe(50);
  });

  it('reflects milestone completion status', () => {
    const result = service.calculate([
      {
        startDate: null,
        endDate: null,
        progressPercent: 100,
        type: 'MILESTONE',
        status: 'COMPLETED',
      },
      {
        startDate: null,
        endDate: null,
        progressPercent: 0,
        type: 'MILESTONE',
        status: 'NOT_STARTED',
      },
    ]);

    expect(result.totalMilestones).toBe(2);
    expect(result.completedMilestones).toBe(1);
  });
});
