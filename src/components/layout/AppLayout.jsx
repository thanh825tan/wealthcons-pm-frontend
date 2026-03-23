import React, { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, Typography, Button } from 'antd';
import {
  ProjectOutlined, FileOutlined, QuestionCircleOutlined,
  MenuFoldOutlined, MenuUnfoldOutlined, LogoutOutlined, UserOutlined
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const { Sider, Header, Content } = Layout;
const { Text } = Typography;

const menuItems = [
  { key: '/projects',     icon: <ProjectOutlined />,       label: 'Dự án' },
  { key: '/shopdrawings', icon: <FileOutlined />,           label: 'Shopdrawing' },
  { key: '/rfi',          icon: <QuestionCircleOutlined />, label: 'RFI' },
];

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const selectedKey = menuItems.find(m => location.pathname.startsWith(m.key))?.key || '/projects';

  const userMenu = {
    items: [
      { key: 'logout', icon: <LogoutOutlined />, label: 'Đăng xuất', danger: true }
    ],
    onClick: ({ key }) => { if (key === 'logout') { logout(); navigate('/login'); } }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible collapsed={collapsed} trigger={null}
        style={{ background: '#0d1b2a', boxShadow: '2px 0 8px rgba(0,0,0,0.3)' }}
        width={220}
      >
        {/* Logo */}
        <div style={{
          height: 64, display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start',
          padding: collapsed ? 0 : '0 20px', gap: 10, borderBottom: '1px solid rgba(255,255,255,0.08)'
        }}>
          <span style={{ fontSize: 22 }}>🏗️</span>
          {!collapsed && <Text strong style={{ color: '#fff', fontSize: 15 }}>Wealthcons PM</Text>}
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ background: '#0d1b2a', borderRight: 'none', marginTop: 8 }}
        />
      </Sider>

      <Layout>
        <Header style={{
          background: '#fff', padding: '0 24px', display: 'flex',
          alignItems: 'center', justifyContent: 'space-between',
          boxShadow: '0 1px 4px rgba(0,0,0,0.1)', position: 'sticky', top: 0, zIndex: 10
        }}>
          <Button
            type="text" icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)} style={{ fontSize: 18 }}
          />
          <Dropdown menu={userMenu} placement="bottomRight">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <Avatar style={{ background: '#c0392b' }} icon={<UserOutlined />} />
              <Text style={{ fontWeight: 500 }}>{user?.fullName || user?.username}</Text>
            </div>
          </Dropdown>
        </Header>

        <Content style={{ margin: 24, minHeight: 'calc(100vh - 112px)' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
