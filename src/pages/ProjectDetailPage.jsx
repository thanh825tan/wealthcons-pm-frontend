import React, { useEffect, useState } from 'react';
import {
  Card, Typography, Button, Tag, Descriptions, Tabs, Space,
  Statistic, Row, Col, message, Breadcrumb
} from 'antd';
import { ArrowLeftOutlined, EditOutlined, FileOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { projectAPI } from '../../api/services';

const { Title, Text } = Typography;

const STATUS_COLOR = { planning: 'blue', active: 'green', on_hold: 'orange', completed: 'purple', cancelled: 'red' };
const STATUS_LABEL = { planning: 'Lập kế hoạch', active: 'Đang thi công', on_hold: 'Tạm dừng', completed: 'Hoàn thành', cancelled: 'Hủy' };

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    projectAPI.get(id)
      .then(res => setProject(res.data.data.project))
      .catch(() => message.error('Không tải được dự án'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Card loading />;
  if (!project) return <Text>Không tìm thấy dự án</Text>;

  return (
    <div>
      <Breadcrumb style={{ marginBottom: 12 }} items={[
        { title: <a onClick={() => navigate('/projects')}>Dự án</a> },
        { title: project.name }
      ]} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/projects')}>Quay lại</Button>
          <Title level={4} style={{ margin: 0 }}>{project.name}</Title>
          <Tag color={STATUS_COLOR[project.status]}>{STATUS_LABEL[project.status]}</Tag>
        </Space>
        <Button icon={<EditOutlined />} onClick={() => navigate('/projects')}>Chỉnh sửa</Button>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        {[
          { label: 'Tiến độ', value: `${project.progress || 0}%`, color: '#0d1b2a' },
          { label: 'Shopdrawing', value: project.shopdrawings?.length || 0, color: '#2980b9' },
          { label: 'RFI', value: project.rfis?.length || 0, color: '#c0392b' },
        ].map(s => (
          <Col xs={8} key={s.label}>
            <Card size="small" style={{ borderTop: `3px solid ${s.color}` }}>
              <Statistic title={s.label} value={s.value} valueStyle={{ color: s.color }} />
            </Card>
          </Col>
        ))}
      </Row>

      <Card>
        <Descriptions title="Thông tin dự án" column={{ xs: 1, sm: 2 }} bordered size="small">
          <Descriptions.Item label="Mã dự án"><Tag color="blue">{project.code}</Tag></Descriptions.Item>
          <Descriptions.Item label="Quản lý">{project.manager?.fullName || '-'}</Descriptions.Item>
          <Descriptions.Item label="Địa điểm" span={2}>{project.location || '-'}</Descriptions.Item>
          <Descriptions.Item label="Ngày bắt đầu">
            {project.startDate ? dayjs(project.startDate).format('DD/MM/YYYY') : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Ngày kết thúc">
            {project.endDate ? dayjs(project.endDate).format('DD/MM/YYYY') : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Mô tả" span={2}>{project.description || '-'}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card style={{ marginTop: 16 }}>
        <Tabs items={[
          {
            key: 'sd', label: <span><FileOutlined /> Shopdrawing</span>,
            children: (
              <div>
                <Button type="primary" style={{ marginBottom: 12, background: '#c0392b', borderColor: '#c0392b' }}
                  onClick={() => navigate(`/shopdrawings?projectId=${id}`)}>
                  Xem tất cả Shopdrawing của dự án
                </Button>
                <Text type="secondary">Tổng: {project.shopdrawings?.length || 0} bản vẽ</Text>
              </div>
            )
          },
          {
            key: 'rfi', label: <span><QuestionCircleOutlined /> RFI</span>,
            children: (
              <div>
                <Button type="primary" style={{ marginBottom: 12, background: '#c0392b', borderColor: '#c0392b' }}
                  onClick={() => navigate(`/rfi?projectId=${id}`)}>
                  Xem tất cả RFI của dự án
                </Button>
                <Text type="secondary">Tổng: {project.rfis?.length || 0} RFI</Text>
              </div>
            )
          }
        ]} />
      </Card>
    </div>
  );
}
