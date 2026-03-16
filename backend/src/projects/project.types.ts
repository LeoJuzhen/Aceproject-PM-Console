export type SystemRole = 'SYSTEM_ADMIN' | 'PROJECT_MANAGER' | 'EMPLOYEE';

export type ProjectRole =
  | 'PROJECT_ADMIN'
  | 'PROJECT_MANAGER'
  | 'PROJECT_MEMBER'
  | 'READ_ONLY_MEMBER';

export type ProjectRecord = {
  id: string;
  name: string;
  code: string;
  description?: string;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProjectMemberRecord = {
  id: string;
  projectId: string;
  userId: string;
  role: ProjectRole;
  createdAt: string;
};
