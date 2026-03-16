import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, DEFAULT_PROJECT_ID } from '../../lib/api-client';

export type TaskComment = {
  id: string;
  projectId: string;
  taskId: string;
  authorId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateTaskCommentPayload = {
  content: string;
};

async function fetchTaskComments(projectId: string, taskId: string): Promise<TaskComment[]> {
  const response = await apiClient.get<TaskComment[]>(`/projects/${projectId}/tasks/${taskId}/comments`);
  return response.data;
}

async function createTaskComment(projectId: string, taskId: string, payload: CreateTaskCommentPayload): Promise<TaskComment> {
  const response = await apiClient.post<TaskComment>(`/projects/${projectId}/tasks/${taskId}/comments`, payload);
  return response.data;
}

export function useTaskCommentsQuery(taskId?: string, projectId: string = DEFAULT_PROJECT_ID) {
  return useQuery({
    queryKey: ['task-comments', projectId, taskId],
    queryFn: () => fetchTaskComments(projectId, taskId!),
    enabled: Boolean(taskId),
  });
}

export function useCreateTaskCommentMutation(taskId?: string, projectId: string = DEFAULT_PROJECT_ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTaskCommentPayload) => createTaskComment(projectId, taskId!, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(['task-comments', projectId, taskId], (current: TaskComment[] | undefined) => [
        ...(current ?? []),
        data,
      ]);
    },
  });
}
