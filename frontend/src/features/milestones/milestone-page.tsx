import { useState } from 'react';
import { Button, Card, List, Skeleton, Tag, Typography, message } from 'antd';
import { useCreateMilestoneMutation, useMilestonesQuery } from './milestones-api';
import { MilestoneFormDrawer } from './milestone-form-drawer';

export function MilestonePage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { data, isLoading } = useMilestonesQuery();
  const createMutation = useCreateMilestoneMutation();

  const handleCreate = async (values: { name: string; dueDate?: string }) => {
    await createMutation.mutateAsync(values);
    message.success('里程碑已创建');
    setDrawerOpen(false);
  };

  return (
    <Card title="里程碑" extra={<Button type="primary" onClick={() => setDrawerOpen(true)}>新建里程碑</Button>}>
      {isLoading ? (
        <Skeleton active />
      ) : (
        <List
          dataSource={data}
          renderItem={(item) => {
            const status = item.completedAt ? '已完成' : '进行中';
            return (
              <List.Item>
                <List.Item.Meta title={<Typography.Text strong>{item.name}</Typography.Text>} description={`截止日期：${item.dueDate?.slice(0, 10) ?? '-'}`} />
                <Tag color={status === '已完成' ? 'green' : 'blue'}>{status}</Tag>
              </List.Item>
            );
          }}
        />
      )}
      <MilestoneFormDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} onSubmit={handleCreate} loading={createMutation.isPending} />
    </Card>
  );
}
