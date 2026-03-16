import { Table, Tag } from 'antd';
import { useResourceLoadQuery } from './resources-api';

const columns = [
  { title: '成员', dataIndex: 'member', key: 'member' },
  { title: '周期', dataIndex: 'period', key: 'period' },
  { title: '已分配工时', dataIndex: 'assignedHours', key: 'assignedHours' },
  { title: '容量工时', dataIndex: 'capacityHours', key: 'capacityHours' },
  { title: '状态', dataIndex: 'status', key: 'status' },
];

export function ResourceLoadGrid() {
  const { data = [] } = useResourceLoadQuery();

  const rows = data.map((item) => ({
    key: `${item.userId}-${item.period}`,
    member: item.userName,
    period: item.period,
    assignedHours: item.assignedHours,
    capacityHours: item.capacityHours,
    status: item.overloaded ? <Tag color="red">超载</Tag> : <Tag color="green">正常</Tag>,
  }));

  return <Table columns={columns} dataSource={rows} pagination={false} />;
}
