import { describe, expect, it } from 'vitest';
import { getTaskDatesPayload } from './dhtmlx-gantt-adapter';

describe('dhtmlx-gantt-adapter', () => {
  it('normalizes dhtmlx default date strings into api-safe task date payloads', () => {
    const payload = getTaskDatesPayload({
      id: 'task_a',
      text: '项目启动',
      start_date: '12-03-2026 00:00',
      end_date: '16-03-2026 00:00',
    } as any);

    expect(payload).toEqual({
      startDate: '2026-03-12',
      endDate: '2026-03-16',
    });
  });
});
