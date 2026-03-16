import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../lib/api-client';
import { SystemRole } from '../auth/permissions';

export type UserRecord = {
  id: string;
  username: string;
  email: string;
  name: string;
  systemRole: SystemRole;
  isActive: boolean;
};

export type CreateUserPayload = {
  username: string;
  email: string;
  name: string;
  password: string;
  systemRole: SystemRole;
};

export type UpdateUserPayload = {
  username?: string;
  email?: string;
  name?: string;
  systemRole?: SystemRole;
  isActive?: boolean;
};

async function fetchUsers(): Promise<UserRecord[]> {
  const response = await apiClient.get<UserRecord[]>('/users');
  return response.data;
}

async function createUser(payload: CreateUserPayload): Promise<UserRecord> {
  const response = await apiClient.post<UserRecord>('/users', payload);
  return response.data;
}

async function updateUser(userId: string, payload: UpdateUserPayload): Promise<UserRecord> {
  const response = await apiClient.patch<UserRecord>(`/users/${userId}`, payload);
  return response.data;
}

async function toggleUserStatus(userId: string): Promise<UserRecord> {
  const response = await apiClient.patch<UserRecord>(`/users/${userId}/toggle-status`);
  return response.data;
}

async function deleteUser(userId: string): Promise<UserRecord> {
  const response = await apiClient.delete<UserRecord>(`/users/${userId}`);
  return response.data;
}

export function useUsersQuery() {
  return useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
  });
}

export function useCreateUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
}

export function useUpdateUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, payload }: { userId: string; payload: UpdateUserPayload }) => updateUser(userId, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
}

export function useToggleUserStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: toggleUserStatus,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
}

export function useDeleteUserMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  });
}
