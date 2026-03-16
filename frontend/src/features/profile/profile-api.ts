import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../lib/api-client';

export type ProfileRecord = {
  id: string;
  username: string;
  email: string;
  name: string;
  systemRole: 'SYSTEM_ADMIN' | 'EMPLOYEE';
  isActive: boolean;
};

export type UpdateProfilePayload = {
  username?: string;
  email?: string;
  name?: string;
};

export type UpdatePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

async function fetchProfile(): Promise<ProfileRecord> {
  const response = await apiClient.get<ProfileRecord>('/users/me');
  return response.data;
}

async function patchProfile(payload: UpdateProfilePayload): Promise<ProfileRecord> {
  const response = await apiClient.patch<ProfileRecord>('/users/me', payload);
  return response.data;
}

async function patchPassword(payload: UpdatePasswordPayload): Promise<{ success: boolean }> {
  const response = await apiClient.patch<{ success: boolean }>('/users/me/password', payload);
  return response.data;
}

export function useProfileQuery() {
  return useQuery({ queryKey: ['profile'], queryFn: fetchProfile });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: patchProfile,
    onSuccess: (data) => {
      queryClient.setQueryData(['profile'], data);
    },
  });
}

export function useUpdatePasswordMutation() {
  return useMutation({ mutationFn: patchPassword });
}
