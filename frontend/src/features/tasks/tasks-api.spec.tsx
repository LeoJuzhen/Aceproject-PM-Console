import '@testing-library/jest-dom/vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useUpdateTaskDatesMutation } from './tasks-api';

const patchMock = vi.fn();

vi.mock('../../lib/api-client', () => ({
  DEFAULT_PROJECT_ID: 'project_seed_1',
  apiClient: {
    patch: (...args: unknown[]) => patchMock(...args),
  },
}));

describe('useUpdateTaskDatesMutation', () => {
  it('invalidates gantt and wbs queries after updating task dates', async () => {
    patchMock.mockResolvedValue({
      data: {
        task: {
          id: 'task_a',
          startDate: '2026-03-17T00:00:00.000Z',
          endDate: '2026-03-20T00:00:00.000Z',
        },
        changes: [
          {
            taskId: 'task_b',
            nextStartDate: '2026-03-21T00:00:00.000Z',
            nextEndDate: '2026-03-24T00:00:00.000Z',
          },
        ],
      },
    });

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
    const invalidateQueriesSpy = vi.spyOn(queryClient, 'invalidateQueries');

    queryClient.setQueryData(['gantt', 'project_seed_1'], {
      tasks: [{ id: 'task_a', startDate: '2026-03-10T00:00:00.000Z', endDate: '2026-03-14T00:00:00.000Z' }],
      dependencies: [],
    });
    queryClient.setQueryData(['wbs', 'project_seed_1'], [
      { id: 'task_a', startDate: '2026-03-10T00:00:00.000Z', endDate: '2026-03-14T00:00:00.000Z', children: [] },
    ]);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useUpdateTaskDatesMutation(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({
        taskId: 'task_a',
        payload: {
          startDate: '2026-03-17',
          endDate: '2026-03-20',
        },
      });
    });

    expect(patchMock).toHaveBeenCalledWith('/tasks/task_a/dates', {
      startDate: '2026-03-17T00:00:00.000Z',
      endDate: '2026-03-20T00:00:00.000Z',
    });

    await waitFor(() => {
      expect(invalidateQueriesSpy).toHaveBeenCalledWith({ queryKey: ['gantt', 'project_seed_1'] });
    });
    expect(invalidateQueriesSpy).toHaveBeenCalledWith({ queryKey: ['wbs', 'project_seed_1'] });
  });
});
