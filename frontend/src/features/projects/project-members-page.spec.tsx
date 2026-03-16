import '@testing-library/jest-dom/vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { ProjectMembersPage } from './project-members-page';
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

vi.mock('../users/users-api', () => ({
  useUsersQuery: () => ({
    data: [
      { id: 'user_pm_1', username: 'project.pm', email: 'pm@company.com', name: 'Project Manager', systemRole: 'PROJECT_MANAGER', isActive: true },
      { id: 'user_leo_1', username: 'leo.member', email: 'leo@company.com', name: 'Leo Member', systemRole: 'EMPLOYEE', isActive: true },
    ],
  }),
}));

vi.mock('./project-members-api', () => ({
  useProjectMembersQuery: () => ({
    data: [
      {
        id: 'membership_seed_emma',
        projectId: 'project_seed_1',
        userId: 'user_emma_1',
        role: 'PROJECT_MANAGER',
        createdAt: '2026-03-12T00:00:00.000Z',
        user: { id: 'user_emma_1', username: 'emma', email: 'emma@company.com', name: 'Emma', systemRole: 'EMPLOYEE', isActive: true },
      },
      {
        id: 'membership_seed_leo',
        projectId: 'project_seed_1',
        userId: 'user_leo_1',
        role: 'READ_ONLY_MEMBER',
        createdAt: '2026-03-12T00:00:00.000Z',
        user: { id: 'user_leo_1', username: 'leo.member', email: 'leo@company.com', name: 'Leo Member', systemRole: 'EMPLOYEE', isActive: true },
      },
    ],
    isLoading: false,
  }),
  useAddProjectMemberMutation: () => ({ isPending: false, mutateAsync: vi.fn() }),
  useUpdateProjectMemberMutation: () => ({ mutateAsync: vi.fn() }),
  useRemoveProjectMemberMutation: () => ({ mutateAsync: vi.fn() }),
}));

describe('ProjectMembersPage', () => {
  it('shows management controls to users who can manage project members', async () => {
    useAuthStore.setState({
      accessToken: 'test-token',
      currentUser: {
        id: 'user_pm_1',
        email: 'pm@company.com',
        name: 'Project Manager',
        systemRole: 'PROJECT_MANAGER',
        systemPermissions: ['projects.members.assign', 'projects.members.view.all-users'],
      },
    });

    render(<ProjectMembersPage />);

    expect(await screen.findByRole('button', { name: '添加成员' })).toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByRole('button', { name: '移除' }).length).toBeGreaterThan(0));
  });

  it('hides management controls from read-only project members', async () => {
    useAuthStore.setState({
      accessToken: 'test-token',
      currentUser: {
        id: 'user_leo_1',
        email: 'leo@company.com',
        name: 'Leo Member',
        systemRole: 'EMPLOYEE',
        systemPermissions: [],
      },
    });

    render(<ProjectMembersPage />);

    expect(await screen.findByText('Leo Member')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '添加成员' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '移除' })).not.toBeInTheDocument();
  });
});
