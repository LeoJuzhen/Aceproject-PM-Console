import { useQuery } from '@tanstack/react-query';
import { apiClient, DEFAULT_PROJECT_ID } from '../../lib/api-client';
import { fallbackResourceLoad } from '../../lib/fallback-data';

export type ResourceLoad = {
  userId: string;
  userName: string;
  period: string;
  assignedHours: number;
  capacityHours: number;
  overloaded: boolean;
};

async function fetchResourceLoad(projectId: string): Promise<ResourceLoad[]> {
  try {
    const response = await apiClient.get<ResourceLoad[]>(`/projects/${projectId}/resources/load`);
    return response.data;
  } catch {
    return fallbackResourceLoad;
  }
}

export function useResourceLoadQuery(projectId: string = DEFAULT_PROJECT_ID) {
  return useQuery({
    queryKey: ['resource-load', projectId],
    queryFn: () => fetchResourceLoad(projectId),
  });
}
