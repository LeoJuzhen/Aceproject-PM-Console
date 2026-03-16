import { useEffect } from 'react';
import { Button, Card, Form, Input, List, Skeleton, Space, Tag, Typography } from 'antd';
import { useCreateTaskCommentMutation, useTaskCommentsQuery } from './comments-api';

type TaskCommentsPanelProps = {
  taskId?: string;
  projectId?: string;
};

type CommentFormValues = {
  content: string;
};

export function TaskCommentsPanel({ taskId, projectId }: TaskCommentsPanelProps) {
  const [form] = Form.useForm<CommentFormValues>();
  const { data, isLoading } = useTaskCommentsQuery(taskId, projectId);
  const createMutation = useCreateTaskCommentMutation(taskId, projectId);

  useEffect(() => {
    form.resetFields();
  }, [form, taskId]);

  const handleSubmit = async (values: CommentFormValues) => {
    await createMutation.mutateAsync({ content: values.content });
    form.resetFields();
  };

  return (
    <Card title="任务评论" size="small">
      {isLoading ? (
        <Skeleton active />
      ) : (
        <List
          locale={{ emptyText: '暂无评论' }}
          dataSource={data}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta
                title={<Typography.Text strong>{item.authorId}</Typography.Text>}
                description={item.content}
              />
              <Tag>{item.createdAt.replace('T', ' ').slice(0, 16)}</Tag>
            </List.Item>
          )}
        />
      )}
      <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 16 }}>
        <Form.Item label="发表评论" name="content" rules={[{ required: true, message: '请输入评论内容' }]}>
          <Input.TextArea rows={3} placeholder="输入任务评论…" />
        </Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" loading={createMutation.isPending} disabled={!taskId}>
            发表评论
          </Button>
        </Space>
      </Form>
    </Card>
  );
}
