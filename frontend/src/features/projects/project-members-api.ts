import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../lib/api-client';
import { ProjectRole, SystemRole } from '../auth/permissions';

export type ProjectMemberRecord = {
  id: string;
  projectId: string;
  userId: string;
  role: ProjectRole;
  createdAt: string;
  user?: {
    id: string;
    username: string;
    email: string;
    name: string;
    systemRole: SystemRole;
    isActive: boolean;
  };
};

export type AddProjectMemberPayload = {
  userId: string;
  role: ProjectRole;
};

export type UpdateProjectMemberPayload = {
  role: ProjectRole;
};

async function fetchProjectMembers(projectId: string): Promise<ProjectMemberRecord[]> {
  const response = await apiClient.get<ProjectMemberRecord[]>(`/projects/${projectId}/members`);
  return response.data;
}

async function addProjectMember(projectId: string, payload: AddProjectMemberPayload): Promise<ProjectMemberRecord> {
  const response = await apiClient.post<ProjectMemberRecord>(`/projects/${projectId}/members`, payload);
  return response.data;
}

async function updateProjectMember(projectId: string, userId: string, payload: UpdateProjectMemberPayload): Promise<ProjectMemberRecord> {
  const response = await apiClient.patch<ProjectMemberRecord>(`/projects/${projectId}/members/${userId}`, payload);
  return response.data;
}

async function removeProjectMember(projectId: string, userId: string): Promise<ProjectMemberRecord> {
  const response = await apiClient.delete<ProjectMemberRecord>(`/projects/${projectId}/members/${userId}`);
  return response.data;
}

export function useProjectMembersQuery(projectId: string) {
  return useQuery({ queryKey: ['project-members', projectId], queryFn: () => fetchProjectMembers(projectId) });
}

export function useAddProjectMemberMutation(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (payload: AddProjectMemberPayload) => addProjectMember(projectId, payload), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project-members', projectId] }) });
}

export function useUpdateProjectMemberMutation(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: ({ userId, payload }: { userId: string; payload: UpdateProjectMemberPayload }) => updateProjectMember(projectId, userId, payload), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project-members', projectId] }) });
}

export function useRemoveProjectMemberMutation(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (userId: string) => removeProjectMember(projectId, userId), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['project-members', projectId] }) });
}
