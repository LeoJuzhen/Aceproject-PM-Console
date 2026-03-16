import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GanttPage } from './gantt-page';
import { useAuthStore } from '../auth/use-auth-store';

vi.mock('../calendar/calendar-api', () => ({
  useProjectCalendarQuery: () => ({ data: undefined }),
}));

vi.mock('../reports/reports-api', () => ({
  useHealthReportQuery: () => ({ data: { criticalPathTaskIds: ['task_a'] } }),
}));

vi.mock('../tasks/tasks-api', () => ({
  useCreateTaskMutation: () => ({ mutateAsync: vi.fn() }),
  useUpdateTaskMutation: () => ({ isPending: false, mutateAsync: vi.fn() }),
  useUpdateTaskDatesMutation: () => ({ isPending: false, mutateAsync: vi.fn() }),
}));

vi.mock('../projects/project-members-api', () => ({
  useProjectMembersQuery: () => ({
    data: [
      { id: 'membership_1', projectId: 'project_seed_1', userId: 'user_leo_1', role: 'READ_ONLY_MEMBER', createdAt: '2026-03-13T00:00:00.000Z' },
    ],
  }),
}));

vi.mock('./gantt-api', () => ({
  useGanttQuery: () => ({
    data: {
      tasks: [{ id: 'task_a', name: '项目启动', status: 'IN_PROGRESS', priority: 'HIGH', progressPercent: 60, startDate: '2026-03-10T00:00:00.000Z', endDate: '2026-03-14T00:00:00.000Z', type: 'SUMMARY' }],
      dependencies: [],
      ganttRows: [],
      ganttData: { data: [], links: [] },
    },
    isLoading: false,
  }),
}));

vi.mock('./dhtmlx-gantt-workspace', () => ({
  DhtmlxGanttWorkspace: (props: any) => (
    <div data-testid="dhtmlx-workspace">{props.readOnly ? 'readonly' : 'editable'}:{props.criticalTaskIds.join(',')}</div>
  ),
}));

vi.mock('./dependencies-api', () => ({
  useCreateDependencyMutation: () => ({ mutateAsync: vi.fn() }),
  useUpdateDependencyMutation: () => ({ mutateAsync: vi.fn() }),
  useDeleteDependencyMutation: () => ({ mutateAsync: vi.fn() }),
}));

describe('GanttPage', () => {
  it('renders the dhtmlx gantt workspace in read-only mode when the actor lacks gantt edit permission', async () => {
    useAuthStore.setState({
      accessToken: 'token',
      currentUser: {
        id: 'user_leo_1',
        email: 'leo@company.com',
        name: 'Leo Member',
        systemRole: 'EMPLOYEE',
        systemPermissions: ['projects.read.assigned'],
      },
    });

    render(<GanttPage />);

    expect(await screen.findByTestId('dhtmlx-workspace')).toHaveTextContent('readonly:task_a');
    expect(screen.queryByRole('button', { name: '编辑任务' })).not.toBeInTheDocument();
    expect(screen.queryByText('依赖面板')).not.toBeInTheDocument();
  });

  it('passes editable mode into the dhtmlx gantt workspace for gantt editors', async () => {
    useAuthStore.setState({
      accessToken: 'token',
      currentUser: {
        id: 'user_leo_1',
        email: 'leo@company.com',
        name: 'Leo Member',
        systemRole: 'EMPLOYEE',
        systemPermissions: ['project.gantt.read', 'project.gantt.edit'],
      },
    });

    render(<GanttPage />);

    expect(await screen.findByTestId('dhtmlx-workspace')).toHaveTextContent('editable:task_a');
  });
});
