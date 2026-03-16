import { useMemo, useState } from 'react';
import { Button, Card, Col, Row, Select, Space, Table, Tag, Typography, message } from 'antd';
import { canManageProjectMembers, canViewAllUsersForProjectAssignment } from '../auth/permissions';
import { useAuthStore } from '../auth/use-auth-store';
import { useUsersQuery } from '../users/users-api';
import { ProjectMemberRecord, useAddProjectMemberMutation, useProjectMembersQuery, useRemoveProjectMemberMutation, useUpdateProjectMemberMutation } from './project-members-api';

const roleOptions = [
  { label: '项目管理员', value: 'PROJECT_ADMIN' },
  { label: '项目经理', value: 'PROJECT_MANAGER' },
  { label: '项目成员', value: 'PROJECT_MEMBER' },
  { label: '只读成员', value: 'READ_ONLY_MEMBER' },
] as const;

const projectRoleMeta: Record<'PROJECT_ADMIN' | 'PROJECT_MANAGER' | 'PROJECT_MEMBER' | 'READ_ONLY_MEMBER', { label: string; description: string; color: string }> = {
  PROJECT_ADMIN: { label: '项目管理员', description: '可管理成员、项目配置、里程碑与项目级设置。', color: 'red' },
  PROJECT_MANAGER: { label: '项目经理', description: '可分配任务、维护依赖关系、推进排程。', color: 'purple' },
  PROJECT_MEMBER: { label: '项目成员', description: '可查看并更新自己参与的任务信息。', color: 'blue' },
  READ_ONLY_MEMBER: { label: '只读成员', description: '仅查看项目信息与报表，不可修改。', color: 'default' },
};

export function ProjectMembersPage() {
  const currentUser = useAuthStore((state) => state.currentUser);
  const projectId = 'project_seed_1';
  const { data: members = [], isLoading } = useProjectMembersQuery(projectId);
  const { data: users = [] } = useUsersQuery();
  const addMutation = useAddProjectMemberMutation(projectId);
  const updateMutation = useUpdateProjectMemberMutation(projectId);
  const removeMutation = useRemoveProjectMemberMutation(projectId);
  const [selectedUserId, setSelectedUserId] = useState<string>();
  const [selectedRole, setSelectedRole] = useState<'PROJECT_ADMIN' | 'PROJECT_MANAGER' | 'PROJECT_MEMBER' | 'READ_ONLY_MEMBER'>('PROJECT_MEMBER');

  const currentMembership = members.find((member) => member.userId === currentUser?.id);
  const allowManageMembers = canManageProjectMembers(currentUser?.systemPermissions, currentMembership?.role);
  const allowAddMembers = allowManageMembers && canViewAllUsersForProjectAssignment(currentUser?.systemPermissions);

  const availableUsers = useMemo(
    () => users.filter((user) => !members.some((member) => member.userId === user.id)),
    [users, members],
  );

  const columns = useMemo(() => {
    const baseColumns = [
      { title: '姓名', dataIndex: ['user', 'name'], key: 'name' },
      { title: '用户名', dataIndex: ['user', 'username'], key: 'username' },
      { title: '邮箱', dataIndex: ['user', 'email'], key: 'email' },
      {
        title: '项目角色',
        dataIndex: 'role',
        key: 'role',
        render: (role: keyof typeof projectRoleMeta) => <Tag color={projectRoleMeta[role].color}>{projectRoleMeta[role].label}</Tag>,
      },
    ];

    if (!allowManageMembers) {
      return baseColumns;
    }

    return [
      ...baseColumns,
      {
        title: '操作',
        key: 'actions',
        render: (_: unknown, record: ProjectMemberRecord) => (
          <Space>
            <Select
              size="small"
              value={record.role}
              options={roleOptions as any}
              style={{ width: 140 }}
              onChange={async (value) => {
                await updateMutation.mutateAsync({ userId: record.userId, payload: { role: value } });
                message.success('项目角色已更新');
              }}
            />
            <Button size="small" danger onClick={async () => { await removeMutation.mutateAsync(record.userId); message.success('项目成员已移除'); }}>
              移除
            </Button>
          </Space>
        ),
      },
    ];
  }, [allowManageMembers, removeMutation, updateMutation]);

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card title="项目角色说明">
            <Space direction="vertical" size="middle">
              {Object.entries(projectRoleMeta).map(([key, meta]) => (
                <div key={key}>
                  <Tag color={meta.color}>{meta.label}</Tag>
                  <Typography.Text type="secondary">{meta.description}</Typography.Text>
                </div>
              ))}
            </Space>
          </Card>
        </Col>
      </Row>

      <Card title="项目成员管理">
        {allowAddMembers ? (
          <Space style={{ marginBottom: 16 }} wrap>
            <Select
              placeholder="选择已有用户"
              style={{ width: 220 }}
              value={selectedUserId}
              onChange={(value) => setSelectedUserId(value)}
              options={availableUsers.map((user) => ({ label: `${user.name} (${user.username})`, value: user.id }))}
            />
            <Select value={selectedRole} style={{ width: 140 }} onChange={(value) => setSelectedRole(value)} options={roleOptions as any} />
            <Button
              type="primary"
              disabled={!selectedUserId}
              loading={addMutation.isPending}
              onClick={async () => {
                if (!selectedUserId) return;
                await addMutation.mutateAsync({ userId: selectedUserId, role: selectedRole });
                setSelectedUserId(undefined);
                message.success('项目成员已添加');
              }}
            >
              添加成员
            </Button>
          </Space>
        ) : null}
        <Table rowKey="id" loading={isLoading} columns={columns} dataSource={members} pagination={false} />
      </Card>
    </Space>
  );
}
