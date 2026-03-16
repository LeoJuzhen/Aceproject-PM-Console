import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, DEFAULT_PROJECT_ID } from '../../lib/api-client';
import { fallbackProjectSettings } from '../../lib/fallback-data';

export type ProjectSettings = {
  id: string;
  projectId: string;
  scheduleMode: 'MANUAL' | 'AUTOMATIC';
  criticalPathEnabled: boolean;
};

export type UpdateProjectSettingsPayload = {
  scheduleMode?: 'MANUAL' | 'AUTOMATIC';
  criticalPathEnabled?: boolean;
};

async function fetchProjectSettings(projectId: string): Promise<ProjectSettings> {
  try {
    const response = await apiClient.get<ProjectSettings>(`/projects/${projectId}/settings`);
    return response.data;
  } catch {
    return fallbackProjectSettings as ProjectSettings;
  }
}

async function patchProjectSettings(projectId: string, payload: UpdateProjectSettingsPayload): Promise<ProjectSettings> {
  try {
    const response = await apiClient.patch<{ setting: ProjectSettings }>(`/projects/${projectId}/settings`, payload);
    return response.data.setting;
  } catch {
    return {
      ...(fallbackProjectSettings as ProjectSettings),
      ...payload,
    } as ProjectSettings;
  }
}

export function useProjectSettingsQuery(projectId: string = DEFAULT_PROJECT_ID) {
  return useQuery({
    queryKey: ['project-settings', projectId],
    queryFn: () => fetchProjectSettings(projectId),
  });
}

export function useUpdateProjectSettingsMutation(projectId: string = DEFAULT_PROJECT_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProjectSettingsPayload) => patchProjectSettings(projectId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(['project-settings', projectId], data);
    },
  });
}
