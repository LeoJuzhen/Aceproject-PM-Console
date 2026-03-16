import { Button, Card, Col, Descriptions, Empty, Progress, Row, Skeleton, Statistic, Tag, Space } from 'antd';
import { Link, useParams } from 'react-router-dom';
import { canManageProjectMembers, canReadProject } from '../auth/permissions';
import { useAuthStore } from '../auth/use-auth-store';
import { useProjectMembersQuery } from './project-members-api';
import { useProjectQuery } from './projects-api';

export function ProjectDetailPage() {
  const { projectId = 'project_seed_1' } = useParams();
  const currentUser = useAuthStore((state) => state.currentUser);
  const { data, isLoading } = useProjectQuery(projectId);
  const { data: members = [] } = useProjectMembersQuery(projectId);
  const currentMembership = members.find((member) => member.userId === currentUser?.id);
  const allowReadProject = canReadProject(currentUser?.systemPermissions, currentMembership?.role);
  const allowManageMembers = canManageProjectMembers(currentUser?.systemPermissions, currentMembership?.role);

  if (isLoading) {
    return <Skeleton active />;
  }

  if (!allowReadProject || !data) {
    return <Empty description="未找到项目或无访问权限" />;
  }

  return (
    <Row gutter={[16, 16]} style={{ width: '100%' }}>
      <Col span={24}>
        <Card
          title="项目概览"
          extra={allowManageMembers ? <Space><Link to={`/projects/${data.id}/members`}><Button>成员管理</Button></Link></Space> : null}
        >
          <Descriptions column={2}>
            <Descriptions.Item label="项目名称">{data.name}</Descriptions.Item>
            <Descriptions.Item label="项目状态"><Tag color={data.archivedAt ? 'default' : 'green'}>{data.archivedAt ? '已归档' : '进行中'}</Tag></Descriptions.Item>
            <Descriptions.Item label="项目编号">{data.code}</Descriptions.Item>
            <Descriptions.Item label="排程模式"><Tag color="purple">手动 / 自动</Tag></Descriptions.Item>
            <Descriptions.Item label="项目说明" span={2}>{data.description ?? '暂无说明'}</Descriptions.Item>
          </Descriptions>
        </Card>
      </Col>
      <Col span={8}><Card><Statistic title="任务总数" value={32} /></Card></Col>
      <Col span={8}><Card><Statistic title="里程碑" value={4} /></Card></Col>
      <Col span={8}><Card><Progress type="circle" percent={58} /></Card></Col>
    </Row>
  );
}
