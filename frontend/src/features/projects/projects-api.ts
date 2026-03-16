import { useQuery } from '@tanstack/react-query';
import { apiClient, DEFAULT_PROJECT_ID } from '../../lib/api-client';
import { fallbackProjects } from '../../lib/fallback-data';

export type ProjectSummary = {
  id: string;
  name: string;
  code: string;
  description?: string;
  archivedAt: string | null;
};

async function fetchProjects(): Promise<ProjectSummary[]> {
  try {
    const response = await apiClient.get<ProjectSummary[]>('/projects');
    return response.data;
  } catch {
    return fallbackProjects;
  }
}

async function fetchProject(projectId: string): Promise<ProjectSummary> {
  try {
    const response = await apiClient.get<ProjectSummary>(`/projects/${projectId}`);
    return response.data;
  } catch {
    return fallbackProjects.find((project) => project.id === projectId) ?? fallbackProjects[0];
  }
}

export function useProjectsQuery() {
  return useQuery({
    queryKey: ['projects'],
    queryFn: fetchProjects,
  });
}

export function useProjectQuery(projectId: string = DEFAULT_PROJECT_ID) {
  return useQuery({
    queryKey: ['project', projectId],
    queryFn: () => fetchProject(projectId),
  });
}
