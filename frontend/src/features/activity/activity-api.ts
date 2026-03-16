import { useQuery } from '@tanstack/react-query';
import { apiClient, DEFAULT_PROJECT_ID } from '../../lib/api-client';
import { fallbackActivities } from '../../lib/fallback-data';

export type ActivityLog = {
  id: string;
  projectId: string;
  taskId?: string;
  actorId: string;
  action: string;
  createdAt: string;
};

async function fetchActivities(projectId: string): Promise<ActivityLog[]> {
  try {
    const response = await apiClient.get<ActivityLog[]>(`/projects/${projectId}/activity-logs`);
    return response.data;
  } catch {
    return fallbackActivities;
  }
}

export function useActivityLogsQuery(projectId: string = DEFAULT_PROJECT_ID) {
  return useQuery({
    queryKey: ['activity-logs', projectId],
    queryFn: () => fetchActivities(projectId),
  });
}
