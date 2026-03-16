import { useState } from 'react';
import { Button, Card, Empty, Skeleton, Space, Table, Tag, Typography, message } from 'antd';
import { canEditWbs, canReadWbs } from '../auth/permissions';
import { useAuthStore } from '../auth/use-auth-store';
import { useProjectMembersQuery } from '../projects/project-members-api';
import { DEFAULT_PROJECT_ID } from '../../lib/api-client';
import { useCreateTaskMutation } from '../tasks/tasks-api';
import { flattenWbs, useWbsQuery } from './wbs-api';
import { WbsTaskFormDrawer } from './wbs-task-form-drawer';

const columns = [
  { title: 'WBS', dataIndex: 'wbs', key: 'wbs' },
  { title: '任务名称', dataIndex: 'name', key: 'name' },
  { title: '负责人', dataIndex: 'owner', key: 'owner' },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    render: (status: string) => {
      const color = status === 'COMPLETED' ? 'green' : status === 'IN_PROGRESS' ? 'blue' : status === 'BLOCKED' ? 'red' : 'gold';
      return <Tag color={color}>{status}</Tag>;
    },
  },
  {
    title: '优先级',
    dataIndex: 'priority',
    key: 'priority',
    render: (priority: string) => <Tag>{priority}</Tag>,
  },
];

export function WbsTreeTable() {
  const currentUser = useAuthStore((state) => state.currentUser);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { data, isLoading } = useWbsQuery();
  const { data: members = [] } = useProjectMembersQuery(DEFAULT_PROJECT_ID);
  const createTaskMutation = useCreateTaskMutation();
  const currentMembership = members.find((member) => member.userId === currentUser?.id);
  const allowRead = canReadWbs(currentUser?.systemPermissions, currentMembership?.role);
  const allowEdit = canEditWbs(currentUser?.systemPermissions, currentMembership?.role);

  if (isLoading) {
    return <Skeleton active />;
  }

  if (!allowRead) {
    return <Empty description="无权访问 WBS" />;
  }

  const rows = flattenWbs(data ?? []);

  const handleCreateTask = async (values: {
    name: string;
    parentTaskId?: string;
    description?: string;
    type: 'SUMMARY' | 'STANDARD' | 'MILESTONE';
    priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    durationDays?: number;
  }) => {
    await createTaskMutation.mutateAsync(values);
    message.success('WBS 任务已创建');
    setDrawerOpen(false);
  };

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="middle">
      {allowEdit ? (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button type="primary" onClick={() => setDrawerOpen(true)}>新建任务</Button>
        </div>
      ) : null}
      <Table columns={columns} dataSource={rows} pagination={false} rowKey="key" />
      {allowEdit ? (
        <WbsTaskFormDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          nodes={data ?? []}
          onSubmit={handleCreateTask}
          loading={createTaskMutation.isPending}
        />
      ) : null}
    </Space>
  );
}

export function WbsPage() {
  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <Typography.Title level={3}>WBS 任务结构</Typography.Title>
      <Card>
        <WbsTreeTable />
      </Card>
    </Space>
  );
}
