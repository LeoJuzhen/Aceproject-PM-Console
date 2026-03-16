import axios from 'axios';
import { SystemPermission, SystemRole } from './permissions';

export type LoginPayload = {
  identifier: string;
  password: string;
};

export type CurrentUser = {
  id: string;
  email: string;
  name: string;
  systemRole: SystemRole;
  systemPermissions: SystemPermission[];
};

export type LoginResponse = {
  accessToken: string;
  user: CurrentUser;
};

const apiClient = axios.create({
  baseURL: 'http://localhost:3000',
});

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/auth/login', payload);
  return response.data;
}
