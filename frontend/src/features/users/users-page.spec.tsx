import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { UsersPage } from './users-page';
import { useAuthStore } from '../auth/use-auth-store';

const deleteMutateAsync = vi.fn();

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

vi.mock('./users-api', () => ({
  useUsersQuery: () => ({
    data: [
      {
        id: 'user_admin_1',
        username: 'leo',
        email: 'admin@company.com',
        name: 'System Admin',
        systemRole: 'SYSTEM_ADMIN',
        isActive: true,
      },
      {
        id: 'user_pm_1',
        username: 'project.pm',
        email: 'pm@company.com',
        name: 'Project Manager',
        systemRole: 'PROJECT_MANAGER',
        isActive: true,
      },
    ],
    isLoading: false,
  }),
  useCreateUserMutation: () => ({ isPending: false, mutateAsync: vi.fn() }),
  useUpdateUserMutation: () => ({ isPending: false, mutateAsync: vi.fn() }),
  useToggleUserStatusMutation: () => ({ isPending: false, mutateAsync: vi.fn() }),
  useDeleteUserMutation: () => ({ isPending: false, mutateAsync: deleteMutateAsync }),
}));

vi.mock('./user-form-drawer', () => ({
  UserFormDrawer: () => <div data-testid="user-form-drawer" />,
}));

describe('UsersPage', () => {
  it('shows the user list to system-level project managers without management actions', async () => {
    useAuthStore.setState({
      accessToken: 'test-token',
      currentUser: {
        id: 'user_pm_1',
        email: 'pm@company.com',
        name: 'Project Manager',
        systemRole: 'PROJECT_MANAGER',
        systemPermissions: ['users.read.all'],
      },
    });

    render(<UsersPage />);

    expect(await screen.findByText('Project Manager')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '新建用户' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '编辑' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '删除' })).not.toBeInTheDocument();
  });

  it('shows create, edit, and delete actions to system administrators except on their own row', async () => {
    useAuthStore.setState({
      accessToken: 'test-token',
      currentUser: {
        id: 'user_admin_1',
        email: 'admin@company.com',
        name: 'System Admin',
        systemRole: 'SYSTEM_ADMIN',
        systemPermissions: ['users.read.all', 'users.create', 'users.update.basic', 'users.toggle.active', 'users.manage.system-role', 'users.delete'],
      },
    });

    render(<UsersPage />);

    expect(await screen.findByRole('button', { name: '新建用户' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: '编辑' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: '删除' }).length).toBe(1);
  });

  it('opens a confirmation dialog when delete is clicked', async () => {
    const user = userEvent.setup();
    useAuthStore.setState({
      accessToken: 'test-token',
      currentUser: {
        id: 'user_admin_1',
        email: 'admin@company.com',
        name: 'System Admin',
        systemRole: 'SYSTEM_ADMIN',
        systemPermissions: ['users.read.all', 'users.create', 'users.update.basic', 'users.toggle.active', 'users.manage.system-role', 'users.delete'],
      },
    });

    render(<UsersPage />);

    await user.click(await screen.findByRole('button', { name: '删除' }));

    expect(await screen.findByText('删除用户')).toBeInTheDocument();
    expect(screen.getByText(/确定删除用户 Project Manager 吗/)).toBeInTheDocument();
  });
});
