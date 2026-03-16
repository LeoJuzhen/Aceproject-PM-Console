import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { ProjectSettingsPanel } from './project-settings-panel';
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

vi.mock('./project-settings-api', () => ({
  useProjectSettingsQuery: () => ({
    data: { id: 'setting_1', projectId: 'project_seed_1', scheduleMode: 'MANUAL', criticalPathEnabled: true },
    isLoading: false,
  }),
  useUpdateProjectSettingsMutation: () => ({ isPending: false, mutateAsync: vi.fn() }),
}));

vi.mock('./project-members-api', () => ({
  useProjectMembersQuery: () => ({
    data: [
      { id: 'membership_1', projectId: 'project_seed_1', userId: 'user_emma_1', role: 'PROJECT_MANAGER', createdAt: '2026-03-13T00:00:00.000Z' },
    ],
  }),
}));

describe('ProjectSettingsPanel', () => {
  it('renders project settings in read-only mode when the actor lacks update permission', async () => {
    useAuthStore.setState({
      accessToken: 'token',
      currentUser: {
        id: 'user_emma_1',
        email: 'emma@company.com',
        name: 'Emma',
        systemRole: 'EMPLOYEE',
        systemPermissions: ['projects.read.assigned'],
      },
    });

    render(<ProjectSettingsPanel />);

    expect(await screen.findByRole('combobox')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '±£¥Ê…Ë÷√' })).not.toBeInTheDocument();
  });
});
