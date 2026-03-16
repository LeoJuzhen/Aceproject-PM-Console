import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { ProjectDetailPage } from './project-detail-page';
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
});

vi.mock('./projects-api', () => ({
  useProjectQuery: () => ({
    data: {
      id: 'project_seed_1',
      name: 'Platform Rollout',
      code: 'PLATFORM',
      description: 'Project detail test',
      archivedAt: null,
    },
    isLoading: false,
  }),
}));

vi.mock('./project-members-api', () => ({
  useProjectMembersQuery: () => ({
    data: [
      { id: 'membership_1', projectId: 'project_seed_1', userId: 'user_leo_1', role: 'PROJECT_MEMBER', createdAt: '2026-03-13T00:00:00.000Z' },
    ],
  }),
}));

describe('ProjectDetailPage', () => {
  it('hides member management when the actor lacks project member-management permission', async () => {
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

    render(
      <MemoryRouter>
        <ProjectDetailPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Platform Rollout')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '成员管理' })).not.toBeInTheDocument();
  });
});
