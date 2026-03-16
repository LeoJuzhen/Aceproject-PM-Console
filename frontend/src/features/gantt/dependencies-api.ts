import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, DEFAULT_PROJECT_ID } from '../../lib/api-client';
import { fallbackGantt } from '../../lib/fallback-data';

export type Dependency = {
  id: string;
  predecessorTaskId: string;
  successorTaskId: string;
  type: 'FS' | 'SS' | 'FF' | 'SF';
  lagDays: number;
};

export type CreateDependencyPayload = {
  predecessorTaskId: string;
  successorTaskId: string;
  type: 'FS' | 'SS' | 'FF' | 'SF';
  lagDays: number;
};

export type UpdateDependencyPayload = CreateDependencyPayload;

async function fetchDependencies(projectId: string): Promise<Dependency[]> {
  try {
    const response = await apiClient.get<Dependency[]>(`/projects/${projectId}/dependencies`);
    return response.data;
  } catch {
    return fallbackGantt.dependencies as Dependency[];
  }
}

async function createDependency(projectId: string, payload: CreateDependencyPayload): Promise<Dependency> {
  try {
    const response = await apiClient.post<Dependency>(`/projects/${projectId}/dependencies`, payload);
    return response.data;
  } catch {
    return {
      id: `dependency_local_${Date.now()}`,
      ...payload,
    };
  }
}

async function updateDependency(dependencyId: string, payload: UpdateDependencyPayload): Promise<Dependency> {
  try {
    const response = await apiClient.patch<Dependency>(`/dependencies/${dependencyId}`, payload);
    return response.data;
  } catch {
    return {
      id: dependencyId,
      ...payload,
    };
  }
}

async function deleteDependency(dependencyId: string): Promise<{ id: string }> {
  try {
    const response = await apiClient.delete<{ id: string }>(`/dependencies/${dependencyId}`);
    return response.data;
  } catch {
    return { id: dependencyId };
  }
}

export function useDependenciesQuery(projectId: string = DEFAULT_PROJECT_ID) {
  return useQuery({
    queryKey: ['dependencies', projectId],
    queryFn: () => fetchDependencies(projectId),
  });
}

export function useCreateDependencyMutation(projectId: string = DEFAULT_PROJECT_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateDependencyPayload) => createDependency(projectId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(['dependencies', projectId], (current: Dependency[] | undefined) => [
        ...((current ?? (fallbackGantt.dependencies as Dependency[])) as Dependency[]),
        data,
      ]);
      queryClient.invalidateQueries({ queryKey: ['gantt', projectId] });
      queryClient.invalidateQueries({ queryKey: ['health-report', projectId] });
    },
  });
}

export function useUpdateDependencyMutation(projectId: string = DEFAULT_PROJECT_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ dependencyId, payload }: { dependencyId: string; payload: UpdateDependencyPayload }) => updateDependency(dependencyId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(['dependencies', projectId], (current: Dependency[] | undefined) =>
        ((current ?? (fallbackGantt.dependencies as Dependency[])) as Dependency[]).map((item) => (item.id === data.id ? data : item)),
      );
      queryClient.invalidateQueries({ queryKey: ['gantt', projectId] });
      queryClient.invalidateQueries({ queryKey: ['health-report', projectId] });
    },
  });
}

export function useDeleteDependencyMutation(projectId: string = DEFAULT_PROJECT_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dependencyId: string) => deleteDependency(dependencyId),
    onSuccess: (data) => {
      queryClient.setQueryData(['dependencies', projectId], (current: Dependency[] | undefined) =>
        ((current ?? (fallbackGantt.dependencies as Dependency[])) as Dependency[]).filter((item) => item.id !== data.id),
      );
      queryClient.invalidateQueries({ queryKey: ['gantt', projectId] });
      queryClient.invalidateQueries({ queryKey: ['health-report', projectId] });
    },
  });
}
