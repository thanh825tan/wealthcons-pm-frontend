import React, { useEffect, useState } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, DatePicker,
  Space, Tag, Typography, Card, Row, Col, Statistic, message, Popconfirm, Tooltip
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, ProjectOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { projectAPI } from '../../api/services';

const { Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const STATUS_COLOR = { planning: 'blue', active: 'green', on_hold: 'orange', completed: 'purple', cancelled: 'red' };
const STATUS_LABEL = { planning: 'Lập kế hoạch', active: 'Đang thi công', on_hold: 'Tạm dừng', completed: 'Hoàn thành', cancelled: 'Hủy' };

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await projectAPI.list({ search });
      setProjects(res.data.data.projects);
    } catch (e) { message.error('Lỗi tải dữ liệu'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [search]);

  const openCreate = () => { setEditing(null); form.resetFields(); setModalOpen(true); };
  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({
      ...record,
      startDate: record.startDate ? dayjs(record.startDate) : null,
      endDate: record.endDate ? dayjs(record.endDate) : null
    });
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    const data = {
      ...values,
      startDate: values.startDate?.format('YYYY-MM-DD'),
      endDate: values.endDate?.format('YYYY-MM-DD')
    };
    try {
      if (editing) {
        await projectAPI.update(editing.id, data);
        message.success('Cập nhật thành công');
      } else {
        await projectAPI.create(data);
        message.success('Tạo dự án thành công');
      }
      setModalOpen(false);
      fetch();
    } catch (e) { message.error(e.response?.data?.message || 'Lỗi'); }
  };

  const handleDelete = async (id) => {
    try {
      await projectAPI.delete(id);
      message.success('Đã xóa dự án');
      fetch();
    } catch (e) { message.error('Không thể xóa dự án'); }
  };

  const stats = {
    total: projects.length,
    active: projects.filter(p => p.status === 'active').length,
    completed: projects.filter(p => p.status === 'completed').length,
    planning: projects.filter(p => p.status === 'planning').length,
  };

  const columns = [
    { title: 'Mã DA', dataIndex: 'code', width: 100, render: (v) => <Tag color="blue">{v}</Tag> },
    {
      title: 'Tên dự án', dataIndex: 'name', render: (v, r) => (
        <Button type="link" style={{ padding: 0, fontWeight: 500 }} onClick={() => navigate(`/projects/${r.id}`)}>
          {v}
        </Button>
      )
    },
    { title: 'Địa điểm', dataIndex: 'location', ellipsis: true },
    { title: 'Quản lý', dataIndex: ['manager', 'fullName'], render: v => v || '-' },
    { title: 'Ngày bắt đầu', dataIndex: 'startDate', render: v => v ? dayjs(v).format('DD/MM/YYYY') : '-', width: 130 },
    { title: 'Ngày kết thúc', dataIndex: 'endDate', render: v => v ? dayjs(v).format('DD/MM/YYYY') : '-', width: 130 },
    { title: 'Tiến độ', dataIndex: 'progress', width: 80, render: v => `${v || 0}%` },
    {
      title: 'Trạng thái', dataIndex: 'status', width: 140,
      render: v => <Tag color={STATUS_COLOR[v]}>{STATUS_LABEL[v]}</Tag>
    },
    {
      title: 'Thao tác', width: 110, fixed: 'right',
      render: (_, r) => (
        <Space size={4}>
          <Tooltip title="Xem chi tiết">
            <Button size="small" type="primary" icon={<EyeOutlined />} onClick={() => navigate(`/projects/${r.id}`)} />
          </Tooltip>
          <Tooltip title="Chỉnh sửa">
            <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(r)} />
          </Tooltip>
          <Popconfirm title="Xóa dự án này?" onConfirm={() => handleDelete(r.id)} okText="Xóa" cancelText="Hủy" okButtonProps={{ danger: true }}>
            <Tooltip title="Xóa">
              <Button size="small" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}><ProjectOutlined /> Quản lý dự án</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}
          style={{ background: '#c0392b', borderColor: '#c0392b' }}>
          Thêm dự án
        </Button>
      </div>

      <Row gutter={16} style={{ marginBottom: 20 }}>
        {[
          { label: 'Tổng dự án', value: stats.total, color: '#0d1b2a' },
          { label: 'Đang thi công', value: stats.active, color: '#27ae60' },
          { label: 'Lập kế hoạch', value: stats.planning, color: '#2980b9' },
          { label: 'Hoàn thành', value: stats.completed, color: '#8e44ad' },
        ].map(s => (
          <Col xs={12} sm={6} key={s.label}>
            <Card size="small" style={{ borderTop: `3px solid ${s.color}` }}>
              <Statistic title={s.label} value={s.value} valueStyle={{ color: s.color, fontSize: 22 }} />
            </Card>
          </Col>
        ))}
      </Row>

      <Card>
        <div style={{ marginBottom: 12 }}>
          <Input.Search
            placeholder="Tìm kiếm tên dự án..."
            onSearch={setSearch} allowClear style={{ maxWidth: 300 }}
          />
        </div>
        <Table
          columns={columns} dataSource={projects} loading={loading}
          rowKey="id" size="small" scroll={{ x: 900 }}
          pagination={{ pageSize: 10, showTotal: (t) => `Tổng ${t} dự án` }}
        />
      </Card>

      <Modal
        title={editing ? 'Chỉnh sửa dự án' : 'Thêm dự án mới'}
        open={modalOpen} onCancel={() => setModalOpen(false)}
        onOk={form.submit} okText={editing ? 'Lưu' : 'Tạo'} cancelText="Hủy"
        okButtonProps={{ style: { background: '#c0392b', borderColor: '#c0392b' } }}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="code" label="Mã dự án" rules={[{ required: true }]}>
                <Input placeholder="VD: WC-2024-001" />
              </Form.Item>
            </Col>
            <Col span={16}>
              <Form.Item name="name" label="Tên dự án" rules={[{ required: true }]}>
                <Input placeholder="Tên dự án" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="location" label="Địa điểm">
            <Input placeholder="Địa chỉ công trình" />
          </Form.Item>
          <Form.Item name="description" label="Mô tả">
            <TextArea rows={3} placeholder="Mô tả dự án" />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="startDate" label="Ngày bắt đầu">
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="endDate" label="Ngày kết thúc">
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="status" label="Trạng thái" initialValue="planning">
                <Select>
                  {Object.entries(STATUS_LABEL).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="progress" label="Tiến độ (%)">
                <Input type="number" min={0} max={100} suffix="%" />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
}
