import { Card, Empty, List, Skeleton, Tag, Typography } from 'antd';
import { useProjectsQuery } from './projects-api';

export function ProjectListPage() {
  const { data, isLoading } = useProjectsQuery();

  return (
    <Card title="项目列表" style={{ width: '100%' }}>
      {isLoading ? (
        <Skeleton active />
      ) : data && data.length > 0 ? (
        <List
          dataSource={data}
          renderItem={(project) => (
            <List.Item>
              <List.Item.Meta
                title={<Typography.Text strong>{project.name}</Typography.Text>}
                description={project.description ? `${project.code} · ${project.description}` : `项目编号：${project.code}`}
              />
              <Tag color="blue">项目</Tag>
            </List.Item>
          )}
        />
      ) : (
        <Empty description="暂无项目" />
      )}
    </Card>
  );
}
