import { useEffect } from 'react';
import { Button, Drawer, Form, Input, InputNumber, Select, Space } from 'antd';
import { WbsNode } from './wbs-api';

type WbsTaskFormValues = {
  name: string;
  parentTaskId?: string;
  description?: string;
  type: 'SUMMARY' | 'STANDARD' | 'MILESTONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  durationDays?: number;
};

type WbsTaskFormProps = {
  open: boolean;
  onClose: () => void;
  loading?: boolean;
  nodes: WbsNode[];
  onSubmit: (values: WbsTaskFormValues) => Promise<void> | void;
};

function flattenOptions(nodes: WbsNode[], depth = 0): Array<{ label: string; value: string }> {
  return nodes.flatMap((node) => [
    { label: `${'—'.repeat(depth)} ${node.name}`.trim(), value: node.id },
    ...flattenOptions(node.children ?? [], depth + 1),
  ]);
}

export function WbsTaskFormDrawer({ open, onClose, loading, nodes, onSubmit }: WbsTaskFormProps) {
  const [form] = Form.useForm<WbsTaskFormValues>();

  useEffect(() => {
    if (!open) {
      form.resetFields();
    }
  }, [form, open]);

  return (
    <Drawer title="新建 WBS 任务" open={open} onClose={onClose} width={420} destroyOnClose>
      <Form
        form={form}
        layout="vertical"
        onFinish={onSubmit}
        initialValues={{ type: 'STANDARD', priority: 'MEDIUM', durationDays: 1 }}
      >
        <Form.Item label="任务名称" name="name" rules={[{ required: true, message: '请输入任务名称' }]}>
          <Input placeholder="请输入任务名称" />
        </Form.Item>
        <Form.Item label="父任务" name="parentTaskId">
          <Select allowClear placeholder="可选，留空则创建顶层任务" options={flattenOptions(nodes)} />
        </Form.Item>
        <Form.Item label="任务类型" name="type">
          <Select
            options={[
              { label: '汇总任务', value: 'SUMMARY' },
              { label: '普通任务', value: 'STANDARD' },
              { label: '里程碑', value: 'MILESTONE' },
            ]}
          />
        </Form.Item>
        <Form.Item label="优先级" name="priority">
          <Select
            options={[
              { label: '低', value: 'LOW' },
              { label: '中', value: 'MEDIUM' },
              { label: '高', value: 'HIGH' },
              { label: '紧急', value: 'CRITICAL' },
            ]}
          />
        </Form.Item>
        <Form.Item label="工期（天）" name="durationDays">
          <InputNumber min={1} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="描述" name="description">
          <Input.TextArea rows={4} />
        </Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" loading={loading}>创建任务</Button>
          <Button onClick={onClose}>取消</Button>
        </Space>
      </Form>
    </Drawer>
  );
}
