import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message, Tabs } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../api/services';

const { Title, Text } = Typography;

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('login');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (values) => {
    setLoading(true);
    try {
      await login(values.email, values.password);
      message.success('Đăng nhập thành công');
      navigate('/');
    } catch (e) {
      message.error(e.response?.data?.message || 'Đăng nhập thất bại');
    } finally { setLoading(false); }
  };

  const handleRegister = async (values) => {
    setLoading(true);
    try {
      await authAPI.register(values);
      message.success('Đăng ký thành công! Vui lòng đăng nhập.');
      setTab('login');
    } catch (e) {
      message.error(e.response?.data?.message || 'Đăng ký thất bại');
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #0d1b2a 0%, #1a3a5c 50%, #c0392b 100%)'
    }}>
      <div style={{ width: '100%', maxWidth: 420, padding: '0 16px' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 16, background: '#e74c3c',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 28, marginBottom: 12, boxShadow: '0 8px 24px rgba(231,76,60,0.4)'
          }}>🏗️</div>
          <Title level={3} style={{ color: '#fff', margin: 0 }}>Wealthcons PM</Title>
          <Text style={{ color: 'rgba(255,255,255,0.6)' }}>Quản lý dự án xây dựng</Text>
        </div>

        <Card style={{ borderRadius: 16, boxShadow: '0 24px 64px rgba(0,0,0,0.4)', border: 'none' }}>
          <Tabs activeKey={tab} onChange={setTab} centered
            items={[
              { key: 'login', label: 'Đăng nhập',
                children: (
                  <Form layout="vertical" onFinish={handleLogin} size="large">
                    <Form.Item name="email" rules={[{ required: true, message: 'Nhập email' }, { type: 'email' }]}>
                      <Input prefix={<MailOutlined />} placeholder="Email" />
                    </Form.Item>
                    <Form.Item name="password" rules={[{ required: true, message: 'Nhập mật khẩu' }]}>
                      <Input.Password prefix={<LockOutlined />} placeholder="Mật khẩu" />
                    </Form.Item>
                    <Form.Item>
                      <Button type="primary" htmlType="submit" block loading={loading}
                        style={{ background: '#c0392b', borderColor: '#c0392b', height: 44, fontSize: 15 }}>
                        Đăng nhập
                      </Button>
                    </Form.Item>
                  </Form>
                )
              },
              { key: 'register', label: 'Đăng ký',
                children: (
                  <Form layout="vertical" onFinish={handleRegister} size="large">
                    <Form.Item name="fullName" rules={[{ required: true }]}>
                      <Input prefix={<UserOutlined />} placeholder="Họ và tên" />
                    </Form.Item>
                    <Form.Item name="username" rules={[{ required: true }]}>
                      <Input prefix={<UserOutlined />} placeholder="Tên đăng nhập" />
                    </Form.Item>
                    <Form.Item name="email" rules={[{ required: true }, { type: 'email' }]}>
                      <Input prefix={<MailOutlined />} placeholder="Email" />
                    </Form.Item>
                    <Form.Item name="password" rules={[{ required: true, min: 6 }]}>
                      <Input.Password prefix={<LockOutlined />} placeholder="Mật khẩu (tối thiểu 6 ký tự)" />
                    </Form.Item>
                    <Form.Item>
                      <Button type="primary" htmlType="submit" block loading={loading}
                        style={{ background: '#c0392b', borderColor: '#c0392b', height: 44, fontSize: 15 }}>
                        Đăng ký
                      </Button>
                    </Form.Item>
                  </Form>
                )
              }
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
