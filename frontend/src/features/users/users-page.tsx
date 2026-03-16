import { useMemo, useState } from 'react';
import { Button, Card, Col, Popconfirm, Row, Space, Table, Tag, Typography, message } from 'antd';
import { canCreateUsers, canDeleteUsers, canManageSystemRoles, canToggleUsers, canUpdateUsers } from '../auth/permissions';
import { useAuthStore } from '../auth/use-auth-store';
import { useCreateUserMutation, useDeleteUserMutation, useToggleUserStatusMutation, useUpdateUserMutation, useUsersQuery, UserRecord } from './users-api';
import { UserFormDrawer } from './user-form-drawer';

const systemRoleMeta: Record<'SYSTEM_ADMIN' | 'PROJECT_MANAGER' | 'EMPLOYEE', { label: string; color: string; description: string }> = {
  SYSTEM_ADMIN: {
    label: '系统管理员',
    color: 'red',
    description: '可管理用户、系统设置、项目与权限配置。',
  },
  PROJECT_MANAGER: {
    label: '项目经理',
    color: 'gold',
    description: '可查看全部用户并管理项目、成员分配与项目内角色。',
  },
  EMPLOYEE: {
    label: '普通员工',
    color: 'blue',
    description: '可访问自身有权限的项目与个人工作区。',
  },
};

export function UsersPage() {
  const currentUser = useAuthStore((state) => state.currentUser);
  const { data = [], isLoading } = useUsersQuery();
  const createMutation = useCreateUserMutation();
  const updateMutation = useUpdateUserMutation();
  const toggleMutation = useToggleUserStatusMutation();
  const deleteMutation = useDeleteUserMutation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);

  const systemPermissions = currentUser?.systemPermissions;
  const allowCreate = canCreateUsers(systemPermissions);
  const allowUpdate = canUpdateUsers(systemPermissions);
  const allowToggle = canToggleUsers(systemPermissions);
  const allowDelete = canDeleteUsers(systemPermissions);
  const allowSystemRoleManagement = canManageSystemRoles(systemPermissions);

  const columns = useMemo(() => {
    const baseColumns = [
      { title: '用户名', dataIndex: 'username', key: 'username' },
      { title: '姓名', dataIndex: 'name', key: 'name' },
      { title: '邮箱', dataIndex: 'email', key: 'email' },
      {
        title: '系统角色',
        dataIndex: 'systemRole',
        key: 'systemRole',
        render: (role: keyof typeof systemRoleMeta) => <Tag color={systemRoleMeta[role].color}>{systemRoleMeta[role].label}</Tag>,
      },
      {
        title: '状态',
        dataIndex: 'isActive',
        key: 'isActive',
        render: (isActive: boolean) => <Tag color={isActive ? 'green' : 'default'}>{isActive ? '启用' : '停用'}</Tag>,
      },
    ];

    if (!allowUpdate && !allowToggle && !allowDelete) {
      return baseColumns;
    }

    return [
      ...baseColumns,
      {
        title: '操作',
        key: 'actions',
        render: (_: unknown, record: UserRecord) => (
          <Space>
            {allowUpdate ? (
              <Button type="link" onClick={() => { setEditingUser(record); setDrawerOpen(true); }}>编辑</Button>
            ) : null}
            {allowToggle ? (
              <Button type="link" danger onClick={async () => { await toggleMutation.mutateAsync(record.id); message.success('用户状态已更新'); }}>
                {record.isActive ? '停用' : '启用'}
              </Button>
            ) : null}
            {allowDelete && currentUser && record.id !== currentUser.id ? (
              <Popconfirm
                title="删除用户"
                description={`确定删除用户 ${record.name} 吗？历史记录会保留，项目成员关系会被移除。`}
                okText="删除"
                cancelText="取消"
                okButtonProps={{ danger: true, loading: deleteMutation.isPending }}
                onConfirm={async () => {
                  await deleteMutation.mutateAsync(record.id);
                  message.success('用户已删除');
                }}
              >
                <Button type="link" danger>删除</Button>
              </Popconfirm>
            ) : null}
          </Space>
        ),
      },
    ];
  }, [allowDelete, allowToggle, allowUpdate, currentUser, deleteMutation, toggleMutation]);

  const handleCreate = () => {
    if (!allowCreate) {
      return;
    }

    setEditingUser(null);
    setDrawerOpen(true);
  };

  const handleSubmit = async (values: any) => {
    if (editingUser) {
      await updateMutation.mutateAsync({ userId: editingUser.id, payload: values });
      message.success('用户已更新');
    } else {
      await createMutation.mutateAsync(values);
      message.success('用户已创建');
    }
    setDrawerOpen(false);
  };

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card title="系统角色说明">
            <Space direction="vertical" size="middle">
              {Object.entries(systemRoleMeta).map(([key, meta]) => (
                <div key={key}>
                  <Tag color={meta.color}>{meta.label}</Tag>
                  <Typography.Text type="secondary">{meta.description}</Typography.Text>
                </div>
              ))}
            </Space>
          </Card>
        </Col>
      </Row>

      <Card title="用户管理" extra={allowCreate ? <Button type="primary" onClick={handleCreate}>新建用户</Button> : null}>
        <Table rowKey="id" loading={isLoading} columns={columns} dataSource={data} pagination={false} />
        <UserFormDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          user={editingUser}
          canManageSystemRoles={allowSystemRoleManagement}
          onSubmit={handleSubmit}
          loading={createMutation.isPending || updateMutation.isPending}
        />
      </Card>
    </Space>
  );
}
