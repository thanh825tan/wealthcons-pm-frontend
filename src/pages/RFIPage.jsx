import React, { useEffect, useState } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, DatePicker,
  Space, Tag, Typography, Card, message, Popconfirm, Tooltip, Row, Col, Badge
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined,
  QuestionCircleOutlined, ExclamationCircleOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { rfiAPI, projectAPI } from '../../api/services';

const { Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const STATUS_COLOR  = { open: 'red', pending: 'orange', answered: 'blue', closed: 'green' };
const STATUS_LABEL  = { open: 'Đang mở', pending: 'Chờ trả lời', answered: 'Đã trả lời', closed: 'Đóng' };
const PRIORITY_COLOR = { low: 'default', medium: 'blue', high: 'orange', urgent: 'red' };
const PRIORITY_LABEL = { low: 'Thấp', medium: 'Bình thường', high: 'Cao', urgent: 'Khẩn cấp' };
const DISC_LABEL    = { architectural: 'Kiến trúc', structural: 'Kết cấu', mep: 'MEP', interior: 'Nội thất', other: 'Khác' };

export default function RFIPage() {
  const [items, setItems] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const filterProject  = searchParams.get('projectId') || '';
  const filterStatus   = searchParams.get('status') || '';
  const filterPriority = searchParams.get('priority') || '';

  const setFilter = (key, val) => {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val); else p.delete(key);
    setSearchParams(p);
  };

  const fetch = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterProject)  params.projectId = filterProject;
      if (filterStatus)   params.status = filterStatus;
      if (filterPriority) params.priority = filterPriority;
      const res = await rfiAPI.list(params);
      setItems(res.data.data.rfis);
    } catch { message.error('Lỗi tải dữ liệu'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    projectAPI.list().then(r => setProjects(r.data.data.projects));
  }, []);

  useEffect(() => { fetch(); }, [filterProject, filterStatus, filterPriority]);

  const openCreate = () => {
    setEditing(null); form.resetFields();
    if (filterProject) form.setFieldValue('projectId', parseInt(filterProject));
    setModalOpen(true);
  };

  const openEdit = (r) => {
    setEditing(r);
    form.setFieldsValue({ ...r, dueDate: r.dueDate ? dayjs(r.dueDate) : null });
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    const data = { ...values, dueDate: values.dueDate?.format('YYYY-MM-DD') };
    try {
      if (editing) {
        await rfiAPI.update(editing.id, data);
        message.success('Cập nhật RFI thành công');
      } else {
        await rfiAPI.create(data);
        message.success('Tạo RFI thành công');
      }
      setModalOpen(false); fetch();
    } catch (e) { message.error(e.response?.data?.message || 'Lỗi'); }
  };

  const handleDelete = async (id) => {
    try { await rfiAPI.delete(id); message.success('Đã xóa RFI'); fetch(); }
    catch { message.error('Không thể xóa'); }
  };

  // stats
  const open = items.filter(i => i.status === 'open').length;
  const urgent = items.filter(i => i.priority === 'urgent').length;

  const columns = [
    { title: 'Số RFI', dataIndex: 'rfiNumber', width: 140,
      render: v => <Tag color="red" style={{ fontFamily: 'monospace' }}>{v}</Tag> },
    { title: 'Tiêu đề', dataIndex: 'title', ellipsis: true,
      render: (v, r) => (
        <Button type="link" style={{ padding: 0, fontWeight: 500, textAlign: 'left' }}
          onClick={() => navigate(`/rfi/${r.id}`)}>
          {r.priority === 'urgent' && <ExclamationCircleOutlined style={{ color: '#e74c3c', marginRight: 4 }} />}
          {v}
        </Button>
      )
    },
    { title: 'Dự án', dataIndex: ['project', 'code'], width: 120, render: v => v ? <Tag>{v}</Tag> : '-' },
    { title: 'Bộ môn', dataIndex: 'discipline', width: 100, render: v => DISC_LABEL[v] || v },
    { title: 'Ưu tiên', dataIndex: 'priority', width: 110,
      render: v => <Tag color={PRIORITY_COLOR[v]}>{PRIORITY_LABEL[v]}</Tag> },
    { title: 'Người gửi', dataIndex: ['submitter', 'fullName'], width: 130, render: v => v || '-' },
    { title: 'Hạn', dataIndex: 'dueDate', width: 100,
      render: (v) => {
        if (!v) return '-';
        const overdue = dayjs(v).isBefore(dayjs()) ;
        return <span style={{ color: overdue ? '#e74c3c' : undefined }}>{dayjs(v).format('DD/MM/YY')}</span>;
      }
    },
    { title: 'Trạng thái', dataIndex: 'status', width: 130,
      render: v => <Tag color={STATUS_COLOR[v]}>{STATUS_LABEL[v]}</Tag> },
    { title: 'Thao tác', width: 100, fixed: 'right', render: (_, r) => (
      <Space size={4}>
        <Tooltip title="Xem chi tiết">
          <Button size="small" type="primary" icon={<EyeOutlined />} onClick={() => navigate(`/rfi/${r.id}`)} />
        </Tooltip>
        <Tooltip title="Chỉnh sửa">
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(r)} />
        </Tooltip>
        <Popconfirm title="Xóa RFI này?" onConfirm={() => handleDelete(r.id)} okText="Xóa" cancelText="Hủy" okButtonProps={{ danger: true }}>
          <Tooltip title="Xóa"><Button size="small" danger icon={<DeleteOutlined />} /></Tooltip>
        </Popconfirm>
      </Space>
    )}
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Space>
          <Title level={4} style={{ margin: 0 }}><QuestionCircleOutlined /> RFI</Title>
          {open > 0 && <Badge count={open} style={{ background: '#e74c3c' }} overflowCount={99} />}
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}
          style={{ background: '#c0392b', borderColor: '#c0392b' }}>
          Tạo RFI mới
        </Button>
      </div>

      {urgent > 0 && (
        <Card size="small" style={{ marginBottom: 12, background: '#fff5f5', borderColor: '#ffa39e' }}>
          <Space><ExclamationCircleOutlined style={{ color: '#e74c3c' }} />
            <span style={{ color: '#e74c3c', fontWeight: 500 }}>{urgent} RFI khẩn cấp cần xử lý</span>
          </Space>
        </Card>
      )}

      <Card style={{ marginBottom: 12 }}>
        <Row gutter={12}>
          <Col xs={24} sm={8}>
            <Select allowClear placeholder="Lọc theo dự án" style={{ width: '100%' }}
              value={filterProject || undefined} onChange={v => setFilter('projectId', v)}>
              {projects.map(p => <Option key={p.id} value={String(p.id)}>{p.code} – {p.name}</Option>)}
            </Select>
          </Col>
          <Col xs={12} sm={8}>
            <Select allowClear placeholder="Ưu tiên" style={{ width: '100%' }}
              value={filterPriority || undefined} onChange={v => setFilter('priority', v)}>
              {Object.entries(PRIORITY_LABEL).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}
            </Select>
          </Col>
          <Col xs={12} sm={8}>
            <Select allowClear placeholder="Trạng thái" style={{ width: '100%' }}
              value={filterStatus || undefined} onChange={v => setFilter('status', v)}>
              {Object.entries(STATUS_LABEL).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}
            </Select>
          </Col>
        </Row>
      </Card>

      <Card>
        <Table columns={columns} dataSource={items} loading={loading} rowKey="id"
          size="small" scroll={{ x: 1000 }}
          pagination={{ pageSize: 15, showTotal: t => `Tổng ${t} RFI` }} />
      </Card>

      <Modal
        title={editing ? 'Chỉnh sửa RFI' : 'Tạo RFI mới'}
        open={modalOpen} onCancel={() => setModalOpen(false)}
        onOk={form.submit} okText={editing ? 'Lưu' : 'Tạo'} cancelText="Hủy"
        okButtonProps={{ style: { background: '#c0392b', borderColor: '#c0392b' } }}
        width={620}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="projectId" label="Dự án" rules={[{ required: true }]}>
            <Select placeholder="Chọn dự án">
              {projects.map(p => <Option key={p.id} value={p.id}>{p.code} – {p.name}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="title" label="Tiêu đề RFI" rules={[{ required: true }]}>
            <Input placeholder="Mô tả ngắn vấn đề cần hỏi" />
          </Form.Item>
          <Form.Item name="description" label="Nội dung" rules={[{ required: true }]}>
            <TextArea rows={4} placeholder="Mô tả chi tiết vấn đề, vị trí, bản vẽ tham chiếu..." />
          </Form.Item>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="discipline" label="Bộ môn" initialValue="other">
                <Select>{Object.entries(DISC_LABEL).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}</Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="priority" label="Ưu tiên" initialValue="medium">
                <Select>{Object.entries(PRIORITY_LABEL).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}</Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="dueDate" label="Hạn trả lời">
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
          </Row>
          {editing && (
            <>
              <Form.Item name="status" label="Trạng thái">
                <Select>{Object.entries(STATUS_LABEL).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}</Select>
              </Form.Item>
              <Form.Item name="answer" label="Nội dung trả lời">
                <TextArea rows={4} placeholder="Điền khi đã có câu trả lời" />
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>
    </div>
  );
}
