import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../features/auth/login-page', () => ({
  LoginPage: () => <div>登录项目管理后台</div>,
}));

vi.mock('../features/dashboard/dashboard-page', () => ({
  DashboardPage: () => <div>项目仪表盘</div>,
}));

vi.mock('../features/users/users-page', () => ({
  UsersPage: () => <div>用户管理页</div>,
}));

vi.mock('./app-layout', async () => {
  const router = await import('react-router-dom');
  return {
    AppLayout: () => (
      <div>
        <router.Outlet />
      </div>
    ),
  };
});

import { AppRouter } from './router';
import { useAuthStore } from '../features/auth/use-auth-store';

function renderWithProviders(initialPath: string) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialPath]}>
        <AppRouter />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('AppRouter', () => {
  it('renders login route when unauthenticated', async () => {
    useAuthStore.setState({ accessToken: null, currentUser: null });

    renderWithProviders('/dashboard');

    expect(await screen.findByText('登录项目管理后台')).toBeInTheDocument();
  });

  it('renders dashboard route when authenticated', async () => {
    useAuthStore.setState({
      accessToken: 'test-token',
      currentUser: {
        id: 'user_admin_1',
        email: 'admin@company.com',
        name: 'System Admin',
        systemRole: 'SYSTEM_ADMIN',
        systemPermissions: ['users.read.all', 'users.create', 'users.manage.system-role'],
      },
    });

    renderWithProviders('/dashboard');

    expect(await screen.findByText('项目仪表盘')).toBeInTheDocument();
  });

  it('redirects users without user-list permission away from /users', async () => {
    useAuthStore.setState({
      accessToken: 'test-token',
      currentUser: {
        id: 'user_emma_1',
        email: 'emma@company.com',
        name: 'Emma',
        systemRole: 'EMPLOYEE',
        systemPermissions: [],
      },
    });

    renderWithProviders('/users');

    expect(await screen.findByText('项目仪表盘')).toBeInTheDocument();
    expect(screen.queryByText('用户管理页')).not.toBeInTheDocument();
  });

  it('allows users with user-list permission to access /users', async () => {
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

    renderWithProviders('/users');

    expect(await screen.findByText('用户管理页')).toBeInTheDocument();
  });
});
