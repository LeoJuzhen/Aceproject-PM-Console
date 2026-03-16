import { useEffect } from 'react';
import { Button, Drawer, Form, Input, Space } from 'antd';

type MilestoneFormValues = {
  name: string;
  dueDate?: string;
};

type MilestoneFormDrawerProps = {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: MilestoneFormValues) => Promise<void> | void;
  loading?: boolean;
};

export function MilestoneFormDrawer({ open, onClose, onSubmit, loading }: MilestoneFormDrawerProps) {
  const [form] = Form.useForm<MilestoneFormValues>();

  useEffect(() => {
    if (!open) {
      form.resetFields();
    }
  }, [form, open]);

  return (
    <Drawer title="新建里程碑" open={open} onClose={onClose} width={420} destroyOnClose>
      <Form form={form} layout="vertical" onFinish={onSubmit}>
        <Form.Item label="里程碑名称" name="name" rules={[{ required: true, message: '请输入里程碑名称' }]}>
          <Input placeholder="请输入里程碑名称" />
        </Form.Item>
        <Form.Item label="截止日期" name="dueDate">
          <Input type="date" />
        </Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" loading={loading}>创建里程碑</Button>
          <Button onClick={onClose}>取消</Button>
        </Space>
      </Form>
    </Drawer>
  );
}
