import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { WbsPage } from './wbs-tree-table';
import { useAuthStore } from '../auth/use-auth-store';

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
      getPropertyValue: () => '',
    })),
  });
});

vi.mock('./wbs-api', () => ({
  useWbsQuery: () => ({
    data: [
      { id: 'task_a', parentTaskId: null, wbsCode: '1', name: '项目启动', type: 'SUMMARY', status: 'IN_PROGRESS', priority: 'HIGH', progressPercent: 60, children: [] },
    ],
    isLoading: false,
  }),
  flattenWbs: () => [{ key: 'task_a', wbs: '1', name: '项目启动', owner: '项目经理', status: 'IN_PROGRESS', priority: 'HIGH' }],
}));

vi.mock('../tasks/tasks-api', () => ({
  useCreateTaskMutation: () => ({ isPending: false, mutateAsync: vi.fn() }),
}));

vi.mock('../projects/project-members-api', () => ({
  useProjectMembersQuery: () => ({
    data: [
      { id: 'membership_1', projectId: 'project_seed_1', userId: 'user_leo_1', role: 'READ_ONLY_MEMBER', createdAt: '2026-03-13T00:00:00.000Z' },
    ],
  }),
}));

vi.mock('./wbs-task-form-drawer', () => ({
  WbsTaskFormDrawer: () => <div data-testid="wbs-drawer" />,
}));

describe('WbsPage', () => {
  it('hides create actions in read-only mode', async () => {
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

    render(<WbsPage />);

    expect(await screen.findByRole('heading', { level: 3 })).toHaveTextContent('WBS');
    expect(screen.queryByRole('button', { name: '新建任务' })).not.toBeInTheDocument();
  });
});

