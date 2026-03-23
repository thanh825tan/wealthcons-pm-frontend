import React, { useEffect, useState } from 'react';
import {
  Card, Typography, Button, Tag, Descriptions, Space, message,
  Form, Input, Select, Timeline, Avatar, Popconfirm, Tooltip, Divider, Modal, Row, Col
} from 'antd';
import {
  ArrowLeftOutlined, EditOutlined, PlusOutlined, DeleteOutlined,
  MailOutlined, MessageOutlined, UserOutlined, ClockCircleOutlined
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { rfiAPI } from '../../api/services';
import { useAuth } from '../../context/AuthContext';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const STATUS_COLOR  = { open: 'red', pending: 'orange', answered: 'blue', closed: 'green' };
const STATUS_LABEL  = { open: 'Đang mở', pending: 'Chờ trả lời', answered: 'Đã trả lời', closed: 'Đóng' };
const PRIORITY_COLOR = { low: 'default', medium: 'blue', high: 'orange', urgent: 'red' };
const PRIORITY_LABEL = { low: 'Thấp', medium: 'Bình thường', high: 'Cao', urgent: 'Khẩn cấp' };
const TYPE_ICON = { email: <MailOutlined />, note: <MessageOutlined />, comment: <MessageOutlined /> };
const TYPE_LABEL = { email: 'Email', note: 'Ghi chú', comment: 'Bình luận' };

export default function RFIDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [rfi, setRfi] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteForm] = Form.useForm();
  const [editModal, setEditModal] = useState(false);
  const [editForm] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      const res = await rfiAPI.get(id);
      setRfi(res.data.data.rfi);
    } catch { message.error('Không tải được RFI'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [id]);

  const handleAddNote = async (values) => {
    setSubmitting(true);
    try {
      await rfiAPI.addEmail(id, values);
      message.success('Đã thêm ghi chú');
      noteForm.resetFields();
      load();
    } catch { message.error('Lỗi'); }
    finally { setSubmitting(false); }
  };

  const handleDeleteNote = async (emailId) => {
    try {
      await rfiAPI.deleteEmail(id, emailId);
      message.success('Đã xóa');
      load();
    } catch { message.error('Không thể xóa'); }
  };

  const handleEditRFI = async (values) => {
    try {
      await rfiAPI.update(id, { ...values, dueDate: values.dueDate?.format('YYYY-MM-DD') });
      message.success('Cập nhật thành công');
      setEditModal(false);
      load();
    } catch { message.error('Lỗi cập nhật'); }
  };

  const openEdit = () => {
    editForm.setFieldsValue({
      ...rfi,
      dueDate: rfi.dueDate ? dayjs(rfi.dueDate) : null
    });
    setEditModal(true);
  };

  if (loading) return <Card loading />;
  if (!rfi) return <Text>Không tìm thấy RFI</Text>;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <Space align="start">
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/rfi')}>Quay lại</Button>
          <div>
            <Space wrap>
              <Tag color="red" style={{ fontFamily: 'monospace', fontSize: 13 }}>{rfi.rfiNumber}</Tag>
              <Tag color={STATUS_COLOR[rfi.status]}>{STATUS_LABEL[rfi.status]}</Tag>
              <Tag color={PRIORITY_COLOR[rfi.priority]}>{PRIORITY_LABEL[rfi.priority]}</Tag>
            </Space>
            <Title level={4} style={{ margin: '4px 0 0' }}>{rfi.title}</Title>
          </div>
        </Space>
        <Button icon={<EditOutlined />} onClick={openEdit}>Chỉnh sửa</Button>
      </div>

      <Row gutter={16}>
        {/* Left: RFI info */}
        <Col xs={24} lg={14}>
          <Card title="Thông tin RFI" style={{ marginBottom: 16 }}>
            <Descriptions column={2} size="small">
              <Descriptions.Item label="Dự án">{rfi.project?.name || '-'}</Descriptions.Item>
              <Descriptions.Item label="Bộ môn">{rfi.discipline}</Descriptions.Item>
              <Descriptions.Item label="Người gửi">{rfi.submitter?.fullName || '-'}</Descriptions.Item>
              <Descriptions.Item label="Phụ trách">{rfi.assignee?.fullName || '-'}</Descriptions.Item>
              <Descriptions.Item label="Ngày tạo">{dayjs(rfi.createdAt).format('DD/MM/YYYY HH:mm')}</Descriptions.Item>
              <Descriptions.Item label="Hạn trả lời">
                {rfi.dueDate ? (
                  <span style={{ color: dayjs(rfi.dueDate).isBefore(dayjs()) && rfi.status === 'open' ? '#e74c3c' : undefined }}>
                    {dayjs(rfi.dueDate).format('DD/MM/YYYY')}
                  </span>
                ) : '-'}
              </Descriptions.Item>
            </Descriptions>
            <Divider style={{ margin: '12px 0' }} />
            <Text strong>Nội dung yêu cầu:</Text>
            <Paragraph style={{ marginTop: 8, whiteSpace: 'pre-wrap', background: '#f9f9f9', padding: 12, borderRadius: 6 }}>
              {rfi.description}
            </Paragraph>

            {rfi.answer && (
              <>
                <Divider style={{ margin: '12px 0' }} />
                <Text strong style={{ color: '#27ae60' }}>✅ Nội dung trả lời:</Text>
                <Paragraph style={{ marginTop: 8, whiteSpace: 'pre-wrap', background: '#f0fff4', padding: 12, borderRadius: 6, borderLeft: '3px solid #27ae60' }}>
                  {rfi.answer}
                </Paragraph>
                {rfi.answeredDate && (
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    <ClockCircleOutlined /> Trả lời ngày {dayjs(rfi.answeredDate).format('DD/MM/YYYY')}
                  </Text>
                )}
              </>
            )}
          </Card>

          {/* Add note form */}
          <Card title={<span><PlusOutlined /> Thêm ghi chú / Email</span>}>
            <Form form={noteForm} layout="vertical" onFinish={handleAddNote}>
              <Row gutter={12}>
                <Col span={8}>
                  <Form.Item name="type" label="Loại" initialValue="note">
                    <Select>
                      <Option value="note">📝 Ghi chú</Option>
                      <Option value="email">📧 Email</Option>
                      <Option value="comment">💬 Bình luận</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={16}>
                  <Form.Item name="subject" label="Tiêu đề">
                    <Input placeholder="Tiêu đề (tùy chọn)" />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="toEmails" label="Gửi tới (email)">
                <Input placeholder="email1@domain.com, email2@domain.com" />
              </Form.Item>
              <Form.Item name="content" label="Nội dung" rules={[{ required: true, message: 'Nhập nội dung' }]}>
                <TextArea rows={4} placeholder="Nội dung ghi chú hoặc email..." />
              </Form.Item>
              <Form.Item style={{ marginBottom: 0 }}>
                <Button type="primary" htmlType="submit" loading={submitting}
                  style={{ background: '#c0392b', borderColor: '#c0392b' }}
                  icon={<PlusOutlined />}>
                  Thêm
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        {/* Right: thread */}
        <Col xs={24} lg={10}>
          <Card title={<span><MessageOutlined /> Lịch sử trao đổi ({rfi.emails?.length || 0})</span>}
            style={{ maxHeight: 700, overflowY: 'auto' }}>
            {!rfi.emails?.length ? (
              <Text type="secondary">Chưa có ghi chú nào. Thêm ghi chú ở bên trái.</Text>
            ) : (
              <Timeline style={{ marginTop: 8 }}
                items={rfi.emails.map(e => ({
                  dot: <Avatar size={28} style={{ background: e.type === 'email' ? '#2980b9' : '#7f8c8d' }} icon={TYPE_ICON[e.type] || <UserOutlined />} />,
                  children: (
                    <Card size="small" style={{ marginBottom: 4, borderLeft: `3px solid ${e.type === 'email' ? '#2980b9' : '#95a5a6'}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <Space size={4} wrap>
                          <Tag color={e.type === 'email' ? 'blue' : 'default'} style={{ fontSize: 11 }}>{TYPE_LABEL[e.type]}</Tag>
                          <Text strong style={{ fontSize: 13 }}>{e.sender?.fullName || 'N/A'}</Text>
                          {e.subject && <Text style={{ fontSize: 12, color: '#555' }}>– {e.subject}</Text>}
                        </Space>
                        <Space size={4}>
                          <Text type="secondary" style={{ fontSize: 11, whiteSpace: 'nowrap' }}>
                            {dayjs(e.sentAt || e.createdAt).format('DD/MM HH:mm')}
                          </Text>
                          {(user?.id === e.fromUser || user?.role === 'admin') && (
                            <Popconfirm title="Xóa ghi chú này?" onConfirm={() => handleDeleteNote(e.id)} okText="Xóa" cancelText="Hủy" okButtonProps={{ danger: true }}>
                              <Tooltip title="Xóa"><Button size="small" type="text" danger icon={<DeleteOutlined />} style={{ fontSize: 11 }} /></Tooltip>
                            </Popconfirm>
                          )}
                        </Space>
                      </div>
                      {e.toEmails && <Text type="secondary" style={{ fontSize: 11 }}>Gửi tới: {e.toEmails}</Text>}
                      <Paragraph style={{ margin: '6px 0 0', fontSize: 13, whiteSpace: 'pre-wrap' }}>{e.content}</Paragraph>
                    </Card>
                  )
                }))}
              />
            )}
          </Card>
        </Col>
      </Row>

      {/* Edit modal */}
      <Modal
        title="Chỉnh sửa RFI" open={editModal} onCancel={() => setEditModal(false)}
        onOk={editForm.submit} okText="Lưu" cancelText="Hủy"
        okButtonProps={{ style: { background: '#c0392b', borderColor: '#c0392b' } }}
        width={600}
      >
        <Form form={editForm} layout="vertical" onFinish={handleEditRFI}>
          <Form.Item name="title" label="Tiêu đề" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="Nội dung">
            <TextArea rows={4} />
          </Form.Item>
          <Row gutter={12}>
            <Col span={8}>
              <Form.Item name="status" label="Trạng thái">
                <Select>{Object.entries(STATUS_LABEL).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}</Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="priority" label="Ưu tiên">
                <Select>{Object.entries(PRIORITY_LABEL).map(([k, v]) => <Option key={k} value={k}>{v}</Option>)}</Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="dueDate" label="Hạn trả lời">
                <Input type="date" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="answer" label="Nội dung trả lời">
            <TextArea rows={4} placeholder="Điền khi đã có câu trả lời chính thức" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
