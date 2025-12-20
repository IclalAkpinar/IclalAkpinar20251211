import React, { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, Typography, Button, theme } from 'antd';
import {
  DashboardOutlined,
  BankOutlined,
  SwapOutlined,
  HistoryOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

export const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAdmin } = useAuth();
  const { token: themeToken } = theme.useToken();

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: 'Ana Sayfa',
    },
    {
      key: '/accounts',
      icon: <BankOutlined />,
      label: 'Hesaplarım',
    },
    {
      key: '/transfer',
      icon: <SwapOutlined />,
      label: 'Para Transferi',
    },
    {
      key: '/transactions',
      icon: <HistoryOutlined />,
      label: 'İşlem Geçmişi',
    },
    {
      key: '/profile',
      icon: <UserOutlined />,
      label: 'Profilim',
    },
  ];

  // Admin menü öğeleri
  if (isAdmin) {
    menuItems.push({
      key: '/admin',
      icon: <TeamOutlined />,
      label: 'Admin Paneli',
    });
  }

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profilim',
      onClick: () => navigate('/profile'),
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Ayarlar',
      onClick: () => navigate('/profile'),
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Çıkış Yap',
      danger: true,
      onClick: () => {
        logout();
        navigate('/login');
      },
    },
  ];

  return (
    <Layout className="min-h-screen">
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        className="shadow-lg"
        style={{ background: themeToken.colorBgContainer }}
      >
        <div className="h-16 flex items-center justify-center border-b border-gray-100">
          {collapsed ? (
            <BankOutlined className="text-2xl text-blue-600" />
          ) : (
            <div className="flex items-center gap-2">
              <BankOutlined className="text-2xl text-blue-600" />
              <Text strong className="text-lg text-blue-600">
                Varlık Yönetim
              </Text>
            </div>
          )}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          className="border-none mt-2"
        />
      </Sider>
      <Layout>
        <Header
          className="flex items-center justify-between px-6 shadow-sm"
          style={{ background: themeToken.colorBgContainer, padding: '0 24px' }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            className="text-lg"
          />
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <Text strong>{user?.fullName}</Text>
              <br />
              <Text type="secondary" className="text-xs">
                {user?.role === 'Admin' ? 'Yönetici' : 'Kullanıcı'}
              </Text>
            </div>
            <Dropdown menu={{ items: userMenuItems }} trigger={['click']}>
              <Avatar
                size="large"
                className="cursor-pointer bg-blue-600"
                icon={<UserOutlined />}
              />
            </Dropdown>
          </div>
        </Header>
        <Content className="m-6 p-6 bg-white rounded-lg shadow-sm min-h-[calc(100vh-112px)]">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

