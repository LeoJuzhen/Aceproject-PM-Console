import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, DEFAULT_PROJECT_ID } from '../../lib/api-client';
import { fallbackCalendar } from '../../lib/fallback-data';

export type ProjectCalendar = {
  id: string;
  projectId: string;
  workdayStartHour: number;
  workdayEndHour: number;
  workingDays: string[];
  holidays: string[];
};

export type UpdateProjectCalendarPayload = {
  workdayStartHour?: number;
  workdayEndHour?: number;
  workingDays?: string[];
  holidays?: string[];
};

async function fetchCalendar(projectId: string): Promise<ProjectCalendar> {
  try {
    const response = await apiClient.get<ProjectCalendar>(`/projects/${projectId}/calendar`);
    return response.data;
  } catch {
    return fallbackCalendar;
  }
}

async function patchCalendar(projectId: string, payload: UpdateProjectCalendarPayload): Promise<ProjectCalendar> {
  try {
    const response = await apiClient.patch<ProjectCalendar>(`/projects/${projectId}/calendar`, payload);
    return response.data;
  } catch {
    return {
      ...fallbackCalendar,
      ...payload,
      workingDays: payload.workingDays ?? fallbackCalendar.workingDays,
      holidays: payload.holidays ?? fallbackCalendar.holidays,
    };
  }
}

export function useProjectCalendarQuery(projectId: string = DEFAULT_PROJECT_ID) {
  return useQuery({
    queryKey: ['project-calendar', projectId],
    queryFn: () => fetchCalendar(projectId),
  });
}

export function useUpdateProjectCalendarMutation(projectId: string = DEFAULT_PROJECT_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProjectCalendarPayload) => patchCalendar(projectId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(['project-calendar', projectId], data);
    },
  });
}
