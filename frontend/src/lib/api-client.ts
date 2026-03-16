import axios from 'axios';
import { useAuthStore } from '../features/auth/use-auth-store';

export const DEFAULT_PROJECT_ID = 'project_seed_1';

export const apiClient = axios.create({
  baseURL: 'http://localhost:3000',
  timeout: 5000,
});

apiClient.interceptors.request.use((config) => {
  const { accessToken, currentUser } = useAuthStore.getState();

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  if (currentUser) {
    config.headers['x-user-id'] = currentUser.id;
    config.headers['x-system-role'] = currentUser.systemRole;
  }

  return config;
});
