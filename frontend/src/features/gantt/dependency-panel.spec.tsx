import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { DependencyPanel } from './dependency-panel';

vi.mock('./dependencies-api', () => ({
  useDependenciesQuery: () => ({
    data: [
      { id: 'dep_1', predecessorTaskId: 'task_a', successorTaskId: 'task_b', type: 'FS', lagDays: 0 },
      { id: 'dep_2', predecessorTaskId: 'task_unknown', successorTaskId: 'task_b', type: 'SS', lagDays: 2 },
    ],
    isLoading: false,
  }),
  useCreateDependencyMutation: () => ({ isPending: false, mutateAsync: vi.fn() }),
  useDeleteDependencyMutation: () => ({ isPending: false, mutateAsync: vi.fn() }),
}));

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

describe('DependencyPanel', () => {
  it('renders dependency list entries with task names and falls back to ids when missing', () => {
    render(
      <DependencyPanel
        tasks={[
          { id: 'task_a', name: '项目启动' },
          { id: 'task_b', name: '需求评审' },
        ]}
      />,
    );

    expect(screen.getByText('项目启动 → 需求评审')).toBeInTheDocument();
    expect(screen.getByText('task_unknown → 需求评审')).toBeInTheDocument();
    expect(screen.queryByText('task_a → task_b')).not.toBeInTheDocument();
  });
});
