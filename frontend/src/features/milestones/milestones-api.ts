import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, DEFAULT_PROJECT_ID } from '../../lib/api-client';
import { fallbackMilestones } from '../../lib/fallback-data';

export type Milestone = {
  id: string;
  projectId: string;
  name: string;
  dueDate: string | null;
  completedAt: string | null;
};

export type CreateMilestonePayload = {
  name: string;
  dueDate?: string;
};

async function fetchMilestones(projectId: string): Promise<Milestone[]> {
  try {
    const response = await apiClient.get<Milestone[]>(`/projects/${projectId}/milestones`);
    return response.data;
  } catch {
    return fallbackMilestones;
  }
}

async function createMilestone(projectId: string, payload: CreateMilestonePayload): Promise<Milestone> {
  const requestPayload = {
    name: payload.name,
    dueDate: payload.dueDate ? `${payload.dueDate}T00:00:00.000Z` : undefined,
  };

  try {
    const response = await apiClient.post<Milestone>(`/projects/${projectId}/milestones`, requestPayload);
    return response.data;
  } catch {
    return {
      id: `milestone_local_${Date.now()}`,
      projectId,
      name: payload.name,
      dueDate: requestPayload.dueDate ?? null,
      completedAt: null,
    };
  }
}

export function useMilestonesQuery(projectId: string = DEFAULT_PROJECT_ID) {
  return useQuery({
    queryKey: ['milestones', projectId],
    queryFn: () => fetchMilestones(projectId),
  });
}

export function useCreateMilestoneMutation(projectId: string = DEFAULT_PROJECT_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateMilestonePayload) => createMilestone(projectId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(['milestones', projectId], (current: Milestone[] | undefined) => [
        data,
        ...(current ?? fallbackMilestones),
      ]);
    },
  });
}
