import React, { useEffect, useState } from 'react';
import {
  Table, Button, Modal, Form, Input, Select, DatePicker, Upload,
  Space, Tag, Typography, Card, message, Popconfirm, Tooltip, Row, Col
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined, UploadOutlined,
  FileOutlined, DownloadOutlined
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useSearchParams } from 'react-router-dom';
import { shopdrawingAPI, projectAPI } from '../../api/services';

const { Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const STATUS_COLOR  = { draft: 'default', submitted: 'blue', under_review: 'orange', approved: 'green', rejected: 'red' };
const STATUS_LABEL  = { draft: 'Nháp', submitted: 'Đã nộp', under_review: 'Đang xét duyệt', approved: 'Đã duyệt', rejected: 'Từ chối' };
const DISC_LABEL    = { architectural: 'Kiến trúc', structural: 'Kết cấu', mep: 'MEP', interior: 'Nội thất', other: 'Khác' };

export default function ShopdrawingsPage() {
  const [items, setItems] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [form] = Form.useForm();
  const [searchParams, setSearchParams] = useSearchParams();

  const filterProject  = searchParams.get('projectId') || '';
  const filterStatus   = searchParams.get('status') || '';
  const filterDiscipline = searchParams.get('discipline') || '';

  const setFilter = (key, val) => {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val); else p.delete(key);
    setSearchParams(p);
  };

  const fetch = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterProject) params.projectId = filterProject;
      if (filterStatus) params.status = filterStatus;
      if (filterDiscipline) params.discipline = filterDiscipline;
      const res = await shopdrawingAPI.list(params);
      setItems(res.data.data.shopdrawings);
    } catch { message.error('Lỗi tải dữ liệu'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    projectAPI.list().then(r => setProjects(r.data.data.projects));
  }, []);

  useEffect(() => { fetch(); }, [filterProject, filterStatus, filterDiscipline]);

  const openCreate = () => {
    setEditing(null); setFileList([]);
    form.resetFields();
    if (filterProject) form.setFieldValue('projectId', parseInt(filterProject));
    setModalOpen(true);
  };

  const openEdit = (r) => {
    setEditing(r); setFileList([]);
    form.setFieldsValue({
      ...r,
      projectId: r.projectId,
      submittedDate: r.submittedDate ? dayjs(r.submittedDate) : null,
      approvedDate: r.approvedDate ? dayjs(r.approvedDate) : null,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => {
      if (v !== undefined && v !== null) {
        if (k === 'submittedDate' || k === 'approvedDate') fd.append(k, v.format('YYYY-MM-DD'));
        else fd.append(k, v);
      }
    });
    if (fileList[0]?.originFileObj) fd.append('file', fileList[0].originFileObj);

    try {
      if (editing) {
        await shopdrawingAPI.update(editing.id, fd);
        message.success('Cập nhật thành công');
      } else {
        await shopdrawingAPI.create(fd);
        message.success('Thêm bản vẽ thành công');
      }
      setModalOpen(false); fetch();
    } catch (e) { message.error(e.response?.data?.message || 'Lỗi'); }
  };

  const handleDelete = async (id) => {
    try { await shopdrawingAPI.delete(id); message.success('Đã xóa'); fetch(); }
    catch { message.error('Không thể xóa'); }
  };

  const columns = [
    { title: 'Số bản vẽ', dataIndex: 'drawingNumber', width: 130, render: v => v ? <Tag color="geekblue">{v}</Tag> : '-' },
    { title: 'Tiêu đề', dataIndex: 'title', ellipsis: true, render: (v, r) => (
      <Space>
        <FileOutlined />
        <span style={{ fontWeight: 500 }}>{v}</span>
        {r.fileName && (
          <Tooltip title={`File: ${r.fileName}`}>
            <Tag icon={<DownloadOutlined />} color="cyan" style={{ cursor: 'pointer' }}
              onClick={() => window.open(`${process.env.REACT_APP_API_URL?.replace('/api','') || ''}/${r.filePath}`)}>
              Tải file
            </Tag>
          </Tooltip>
        )}
      </Space>
    )},
    { title: 'Dự án', dataIndex: ['project', 'name'], ellipsis: true, render: (v, r) => r.project ? <Tag>{r.project.code}</Tag> : '-' },
    { title: 'Bộ môn', dataIndex: 'discipline', width: 110, render: v => DISC_LABEL[v] || v },
    { title: 'Rev', dataIndex: 'revision', width: 60, align: 'center' },
    { title: 'Ngày nộp', dataIndex: 'submittedDate', width: 110, render: v => v ? dayjs(v).format('DD/MM/YY') : '-' },
    { title: 'Người nộp', dataIndex: ['submitter', 'fullName'], width: 130, render: v => v || '-' },
    { title: 'Trạng thái', dataIndex: 'status', width: 140,
      render: v => <Tag color={STATUS_COLOR[v]}>{STATUS_LABEL[v]}</Tag> },
    { title: 'Thao tác', width: 90, fixed: 'right', render: (_, r) => (
      <Space size={4}>
        <Tooltip title="Chỉnh sửa"><Button size="small" icon={<EditOutlined />} onClick={() => openEdit(r)} /></Tooltip>
        <Popconfirm title="Xóa bản vẽ này?" onConfirm={() => handleDelete(r.id)} okText="Xóa" cancelText="Hủy" okButtonProps={{ danger: true }}>
          <Tooltip title="Xóa"><Button size="small" danger icon={<DeleteOutlined />} /></Tooltip>
        </Popconfirm>
      </Space>
    )}
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}><FileOutlined /> Shopdrawing</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}
          style={{ background: '#c0392b', borderColor: '#c0392b' }}>
          Thêm bản vẽ
        </Button>
      </div>

      <Card style={{ marginBottom: 12 }}>
        <Row gutter={12}>
          <Col xs={24} sm={8}>
            <Select allowClear placeholder="Lọc theo dự án" style={{ width: '100%' }}
              value={filterProject || undefined} onChange={v => setFilter('projectId', v)}>
              {projects.map(p => <Option key={p.id} value={String(p.id)}>{p.code} – {p.name}</Option>)}
            </Select>
          </Col>
          <Col xs={12} sm={8}>
            <Select allowClear placeholder="Bộ môn" style={{ width: '100%' }}
              value={filterDiscipline || undefined} onChange={v => setFilter('discipline', v)}>
              {Object.entries(DISC_LABEL).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}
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
          pagination={{ pageSize: 15, showTotal: t => `Tổng ${t} bản vẽ` }} />
      </Card>

      <Modal
        title={editing ? 'Chỉnh sửa bản vẽ' : 'Thêm bản vẽ mới'}
        open={modalOpen} onCancel={() => setModalOpen(false)}
        onOk={form.submit} okText={editing ? 'Lưu' : 'Thêm'} cancelText="Hủy"
        okButtonProps={{ style: { background: '#c0392b', borderColor: '#c0392b' } }}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={12}>
            <Col span={10}>
              <Form.Item name="drawingNumber" label="Số bản vẽ">
                <Input placeholder="VD: SD-A-001" />
              </Form.Item>
            </Col>
            <Col span={14}>
              <Form.Item name="title" label="Tiêu đề" rules={[{ required: true }]}>
                <Input placeholder="Tên bản vẽ" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={14}>
              <Form.Item name="projectId" label="Dự án" rules={[{ required: true }]}>
                <Select placeholder="Chọn dự án">
                  {projects.map(p => <Option key={p.id} value={p.id}>{p.code} – {p.name}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={10}>
              <Form.Item name="discipline" label="Bộ môn" initialValue="other">
                <Select>{Object.entries(DISC_LABEL).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}</Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="revision" label="Revision" initialValue="A">
                <Input />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="submittedDate" label="Ngày nộp">
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="status" label="Trạng thái" initialValue="draft">
                <Select>{Object.entries(STATUS_LABEL).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}</Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item label="File đính kèm">
            <Upload
              fileList={fileList} beforeUpload={() => false} maxCount={1}
              onChange={({ fileList: fl }) => setFileList(fl)}
              accept=".pdf,.dwg,.dxf,.jpg,.png,.zip">
              <Button icon={<UploadOutlined />}>Chọn file</Button>
              <span style={{ marginLeft: 8, color: '#888', fontSize: 12 }}>PDF, DWG, DXF, ảnh (tối đa 50MB)</span>
            </Upload>
            {editing?.fileName && !fileList.length && (
              <div style={{ marginTop: 6, color: '#1677ff', fontSize: 12 }}>File hiện tại: {editing.fileName}</div>
            )}
          </Form.Item>
          <Form.Item name="comments" label="Ghi chú">
            <TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
