import { Card, List, Skeleton, Tag, Typography } from 'antd';
import { useActivityLogsQuery } from './activity-api';

export function ActivityPage() {
  const { data, isLoading } = useActivityLogsQuery();

  return (
    <Card title="活动日志">
      {isLoading ? (
        <Skeleton active />
      ) : (
        <List
          dataSource={data}
          renderItem={(item) => (
            <List.Item>
              <List.Item.Meta
                title={<Typography.Text strong>{item.action}</Typography.Text>}
                description={`${item.actorId} · ${item.createdAt.replace('T', ' ').slice(0, 16)}`}
              />
              <Tag color={item.action.includes('CHANGED') ? 'green' : item.action.includes('UPDATED') ? 'orange' : 'blue'}>
                log
              </Tag>
            </List.Item>
          )}
        />
      )}
    </Card>
  );
}
