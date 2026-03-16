import { Button, Card, Form, InputNumber, List, Select, Typography, message } from 'antd';
import { useMemo } from 'react';
import { useDeleteDependencyMutation, useCreateDependencyMutation, useDependenciesQuery } from './dependencies-api';

type DependencyPanelProps = {
  tasks: Array<{ id: string; name: string }>;
};

export function DependencyPanel({ tasks }: DependencyPanelProps) {
  const [form] = Form.useForm();
  const { data, isLoading } = useDependenciesQuery();
  const createMutation = useCreateDependencyMutation();
  const deleteMutation = useDeleteDependencyMutation();

  const taskOptions = tasks.map((task) => ({ label: task.name, value: task.id }));
  const taskNameMap = useMemo(
    () => Object.fromEntries(tasks.map((task) => [task.id, task.name])),
    [tasks],
  );

  const getTaskLabel = (taskId: string) => taskNameMap[taskId] ?? taskId;

  const handleSubmit = async (values: {
    predecessorTaskId: string;
    successorTaskId: string;
    type: 'FS' | 'SS' | 'FF' | 'SF';
    lagDays: number;
  }) => {
    await createMutation.mutateAsync(values);
    message.success('依赖关系已创建');
    form.resetFields();
  };

  const handleDelete = async (dependencyId: string) => {
    await deleteMutation.mutateAsync(dependencyId);
    message.success('依赖关系已删除');
  };

  return (
    <Card title="依赖关系管理">
      <Form form={form} layout="inline" onFinish={handleSubmit} initialValues={{ type: 'FS', lagDays: 0 }} style={{ marginBottom: 16, rowGap: 12 }}>
        <Form.Item name="predecessorTaskId" rules={[{ required: true, message: '请选择前置任务' }]}>
          <Select placeholder="前置任务" style={{ width: 180 }} options={taskOptions} />
        </Form.Item>
        <Form.Item name="successorTaskId" rules={[{ required: true, message: '请选择后置任务' }]}>
          <Select placeholder="后置任务" style={{ width: 180 }} options={taskOptions} />
        </Form.Item>
        <Form.Item name="type">
          <Select style={{ width: 90 }} options={[{ label: 'FS', value: 'FS' }, { label: 'SS', value: 'SS' }, { label: 'FF', value: 'FF' }, { label: 'SF', value: 'SF' }]} />
        </Form.Item>
        <Form.Item name="lagDays">
          <InputNumber min={0} style={{ width: 100 }} placeholder="Lag" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={createMutation.isPending}>新增依赖</Button>
        </Form.Item>
      </Form>

      <List
        loading={isLoading}
        dataSource={data}
        renderItem={(item) => (
          <List.Item actions={[<Button type="link" danger onClick={() => handleDelete(item.id)} loading={deleteMutation.isPending}>删除</Button>]}>
            <List.Item.Meta title={<Typography.Text strong>{`${getTaskLabel(item.predecessorTaskId)} → ${getTaskLabel(item.successorTaskId)}`}</Typography.Text>} description={`Lag: ${item.lagDays} 天`} />
            <Typography.Text type="secondary">{item.type}</Typography.Text>
          </List.Item>
        )}
      />
    </Card>
  );
}
