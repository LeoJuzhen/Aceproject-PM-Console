import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { DhtmlxGanttWorkspace } from './dhtmlx-gantt-workspace';

const capturedProps: { current: any } = { current: null };
const attachedEvents = new Map<string, (...args: any[]) => any>();
const ganttInstance = {
  attachEvent: vi.fn((name: string, callback: (...args: any[]) => any) => {
    attachedEvents.set(name, callback);
    return `event-${name}`;
  }),
  detachEvent: vi.fn(),
  getLink: vi.fn((id: string) => ({ id, source: 'task_a', target: 'task_b', type: '0', lag: 1 })),
  updateLink: vi.fn(),
  deleteLink: vi.fn(),
};

vi.mock('@dhtmlx/trial-react-gantt', async () => {
  const React = await import('react');
  return {
    __esModule: true,
    default: React.forwardRef((props: any, ref) => {
      capturedProps.current = props;
      if (ref && typeof ref === 'object') {
        (ref as any).current = { instance: ganttInstance };
      }
      return <div data-testid="mock-gantt" />;
    }),
  };
});

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });

  Object.defineProperty(window, 'getComputedStyle', {
    writable: true,
    value: vi.fn().mockImplementation(() => ({
      getPropertyValue: vi.fn().mockReturnValue(''),
      overflow: 'auto',
      overflowX: 'auto',
      overflowY: 'auto',
    })),
  });
});

describe('DhtmlxGanttWorkspace', () => {
  it('maps app gantt tasks and dependencies into dhtmlx data and bridges save callbacks', async () => {
    attachedEvents.clear();
    ganttInstance.attachEvent.mockClear();
    ganttInstance.detachEvent.mockClear();
    ganttInstance.getLink.mockClear();
    ganttInstance.updateLink.mockClear();
    ganttInstance.deleteLink.mockClear();

    const onCreateTask = vi.fn().mockResolvedValue({ id: 'task_created_1' });
    const onUpdateTask = vi.fn().mockResolvedValue(undefined);
    const onUpdateTaskDates = vi.fn().mockResolvedValue(undefined);
    const onCreateDependency = vi.fn().mockResolvedValue({ id: 'dep_created_1' });
    const onUpdateDependency = vi.fn().mockResolvedValue(undefined);
    const onDeleteDependency = vi.fn().mockResolvedValue(undefined);

    render(
      <DhtmlxGanttWorkspace
        tasks={[
          {
            id: 'task_a',
            name: '项目启动',
            parentTaskId: null,
            startDate: '2026-03-10T00:00:00.000Z',
            endDate: '2026-03-14T00:00:00.000Z',
            progressPercent: 60,
            type: 'SUMMARY',
            status: 'IN_PROGRESS',
            priority: 'HIGH',
            description: '项目说明',
          },
          {
            id: 'task_b',
            name: '需求评审',
            parentTaskId: null,
            startDate: '2026-03-15T00:00:00.000Z',
            endDate: '2026-03-18T00:00:00.000Z',
            progressPercent: 0,
            type: 'STANDARD',
            status: 'NOT_STARTED',
            priority: 'MEDIUM',
            description: '',
          },
        ]}
        dependencies={[
          {
            id: 'dep_1',
            predecessorTaskId: 'task_a',
            successorTaskId: 'task_b',
            type: 'FS',
            lagDays: 1,
          },
        ]}
        zoomLevel="day"
        showCriticalPath
        criticalTaskIds={['task_a']}
        onCreateTask={onCreateTask}
        onUpdateTask={onUpdateTask}
        onUpdateTaskDates={onUpdateTaskDates}
        onCreateDependency={onCreateDependency}
        onUpdateDependency={onUpdateDependency}
        onDeleteDependency={onDeleteDependency}
      />,
    );

    expect(capturedProps.current.tasks[0]).toMatchObject({
      id: 'task_a',
      text: '项目启动',
      type: 'project',
      progress: 0.6,
      priority: 'HIGH',
    });
    expect(capturedProps.current.links[0]).toMatchObject({
      id: 'dep_1',
      source: 'task_a',
      target: 'task_b',
      type: '0',
      lag: 1,
    });

    await capturedProps.current.data.save('task', 'update', {
      id: 'task_a',
      text: '项目启动-更新',
      description: '新的说明',
      status: 'COMPLETED',
      priority: 'CRITICAL',
      progressPercent: 100,
      progress: 1,
      start_date: new Date(2026, 2, 12),
      end_date: new Date(2026, 2, 16),
    }, 'task_a');

    expect(onUpdateTask).toHaveBeenCalledWith('task_a', expect.objectContaining({
      name: '项目启动-更新',
      description: '新的说明',
      status: 'COMPLETED',
      priority: 'CRITICAL',
      progressPercent: 100,
    }));
    expect(onUpdateTaskDates).toHaveBeenCalledWith('task_a', {
      startDate: '2026-03-12',
      endDate: '2026-03-16',
    });

    const createLinkResult = await capturedProps.current.data.save('link', 'create', {
      id: 'temp_link_1',
      source: 'task_a',
      target: 'task_b',
      type: '1',
      lag: 2,
    }, 'temp_link_1');

    expect(onCreateDependency).toHaveBeenCalledWith({
      predecessorTaskId: 'task_a',
      successorTaskId: 'task_b',
      type: 'SS',
      lagDays: 2,
    });
    expect(createLinkResult).toEqual({ id: 'dep_created_1' });

    await capturedProps.current.data.save('link', 'update', {
      id: 'dep_1',
      source: 'task_a',
      target: 'task_b',
      type: '2',
      lag: 5,
    }, 'dep_1');

    expect(onUpdateDependency).toHaveBeenCalledWith('dep_1', {
      predecessorTaskId: 'task_a',
      successorTaskId: 'task_b',
      type: 'FF',
      lagDays: 5,
    });

    await act(async () => {
      const callback = attachedEvents.get('onLinkDblClick');
      await callback?.('dep_1');
    });

    expect(await screen.findByText('编辑依赖关系')).toBeInTheDocument();
    expect(screen.getByText('依赖 ID：dep_1')).toBeInTheDocument();
    expect(screen.getByText('项目启动 → 需求评审')).toBeInTheDocument();
    expect(screen.getByText('提示：lagDays 表示前置与后置任务之间的间隔天数。')).toBeInTheDocument();

    const lagInput = screen.getByRole('spinbutton');
    fireEvent.change(lagInput, { target: { value: '7' } });
    fireEvent.click(screen.getByRole('button', { name: /保\s*存/ }));

    await waitFor(() => {
      expect(onUpdateDependency).toHaveBeenCalledWith('dep_1', {
        predecessorTaskId: 'task_a',
        successorTaskId: 'task_b',
        type: 'FS',
        lagDays: 7,
      });
    });
    expect(ganttInstance.updateLink).toHaveBeenCalledWith('dep_1');

    await act(async () => {
      const callback = attachedEvents.get('onLinkDblClick');
      await callback?.('dep_1');
    });

    fireEvent.click(await screen.findByRole('button', { name: '删除这条依赖' }));

    await waitFor(() => {
      expect(onDeleteDependency).toHaveBeenCalledWith('dep_1');
    });
    expect(ganttInstance.deleteLink).toHaveBeenCalledWith('dep_1');
  });
});
