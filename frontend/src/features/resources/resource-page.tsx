import { Card, Skeleton, Space, Typography } from 'antd';
import { useResourceLoadQuery } from './resources-api';
import { ResourceLoadGrid } from './resource-load-grid';

export function ResourcePage() {
  const { isLoading } = useResourceLoadQuery();

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <Typography.Title level={3}>资源负载</Typography.Title>
      <Card>{isLoading ? <Skeleton active /> : <ResourceLoadGrid />}</Card>
    </Space>
  );
}
