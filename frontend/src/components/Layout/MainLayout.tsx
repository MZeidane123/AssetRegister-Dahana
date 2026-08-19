import { useState } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  Layout,
  Menu,
  Button,
  Dropdown,
  Avatar,
  Badge,
  Typography,
  theme,
  ConfigProvider,
} from 'antd'
import {
  DashboardOutlined,
  HddOutlined,
  FileTextOutlined,
  LaptopOutlined,
  AppstoreOutlined,
  BookOutlined,
  DatabaseOutlined,
  TeamOutlined,
  AuditOutlined,
  BellOutlined,
  LogoutOutlined,
  UserOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons'
import { useAuthStore } from '@/stores/authStore'
import { useUnreadCount } from '@/api/useNotifications'
import type { MenuProps } from 'antd'

const { Header, Sider, Content } = Layout
const { Text } = Typography

// Tambahkan "type: 'group'" untuk memberi separator visual antar kelompok menu
const allMenuItems: any[] = [
  {
    key: '/dashboard',
    icon: <DashboardOutlined />,
    label: 'Dashboard',
  },
  {
    key: 'asset-management',
    icon: <HddOutlined />,
    label: 'Manajemen Aset',
    children: [
      {
        key: '/physical-assets',
        icon: <HddOutlined />,
        label: 'Aset Physical',
      },
      {
        key: '/license-assets',
        icon: <FileTextOutlined />,
        label: 'Aset Lisensi',
      },
      {
        key: '/notebook-assets',
        icon: <LaptopOutlined />,
        label: 'Aset Notebook',
      },
      {
        key: '/software-assets',
        icon: <AppstoreOutlined />,
        label: 'Aset Software/Aplikasi',
      },
      {
        key: '/server-assets',
        icon: <DatabaseOutlined />,
        label: 'Aset Server',
        adminOnly: true,
      },
    ],
  },
  {
    type: 'group',
    label: 'DATA & AKSES',
    children: [
      {
        key: '/asset-register',
        icon: <BookOutlined />,
        label: 'Asset Register',
      },
      {
        key: '/master-data',
        icon: <DatabaseOutlined />,
        label: 'Master Data',
      },
      {
        key: '/users',
        icon: <TeamOutlined />,
        label: 'Manajemen User',
        adminOnly: true,
      },
    ],
  },
  {
    type: 'group',
    label: 'MONITORING',
    children: [
      {
        key: '/audit-log',
        icon: <AuditOutlined />,
        label: 'Log Aktivitas',
      },
      {
        key: '/notifications',
        icon: <BellOutlined />,
        label: 'Notifikasi',
      },
    ],
  },
]

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const { data: unreadCount } = useUnreadCount()
  const { token: { colorBgContainer, borderRadiusLG } } = theme.useToken()

  const isAdmin = user?.roles?.some((r) => r.name === 'Admin IT') ?? false

  // filterMenu sekarang juga menangani item bertipe "group"
  const filterMenu = (items: any[]): any[] => {
    return items
      .filter((item) => !(item.adminOnly && !isAdmin))
      .map((item) => {
        if (item.children) {
          return { ...item, children: filterMenu(item.children) }
        }
        return item
      })
      .filter((item) => item.type !== 'group' || (item.children && item.children.length > 0))
  }

  const menuItems = filterMenu(allMenuItems as any[])

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key) navigate(key)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      onClick: handleLogout,
    },
  ]

  const getSelectedKeys = () => {
    const path = location.pathname
    return [path]
  }

  const getOpenKeys = () => {
    const path = location.pathname
    if (
      path.startsWith('/physical-assets') ||
      path.startsWith('/license-assets') ||
      path.startsWith('/notebook-assets') ||
      path.startsWith('/software-assets')
    ) {
      return ['asset-management']
    }
    return []
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        style={{
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Logo / Title */}
        <div
          style={{
            padding: collapsed ? '16px 8px' : '22px 12px 14px 12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <img
            src="/logo%20putih%20nya%20dahana.png"
            alt="Logo DAHANA"
            style={{
              maxHeight: collapsed ? 38 : 65,
              width: collapsed ? 'auto' : '92%',
              maxWidth: '100%',
              objectFit: 'contain',
              transition: 'all 0.2s ease',
            }}
          />
        </div>

        {/* Menu navigasi — tema kustom untuk spacing & kontras konsisten */}
        <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          <ConfigProvider
            theme={{
              components: {
                Menu: {
                  darkItemColor: 'rgba(255,255,255,0.75)',      // teks non-aktif lebih terang dari default
                  darkItemHoverColor: '#ffffff',
                  darkSubMenuItemBg: 'rgba(255,255,255,0.03)',   // beda tipis dari bg utama, jadi submenu terlihat sebagai grup
                  darkItemSelectedBg: '#1677ff',
                  itemHeight: 40,
                  itemMarginBlock: 4,                            // menyamakan jarak antar item, termasuk di submenu
                  itemMarginInline: 8,
                  itemBorderRadius: 8,
                  groupTitleColor: 'rgba(255,255,255,0.35)',
                  groupTitleFontSize: 11,
                },
              },
            }}
          >
            <Menu
              theme="dark"
              mode="inline"
              selectedKeys={getSelectedKeys()}
              defaultOpenKeys={getOpenKeys()}
              items={menuItems}
              onClick={handleMenuClick}
            />
          </ConfigProvider>
        </div>

        {/* Profil pengguna di paling bawah sidebar */}
        <Dropdown menu={{ items: userMenuItems }} placement="topLeft" trigger={['click']}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: collapsed ? 0 : 10,
              padding: collapsed ? '12px 0' : '12px 16px',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              cursor: 'pointer',
              justifyContent: collapsed ? 'center' : 'flex-start',
              transition: 'all 0.2s',
              flexShrink: 0,
            }}
          >
            <Avatar icon={<UserOutlined />} style={{ flexShrink: 0, backgroundColor: '#1677ff' }} />
            {!collapsed && (
              <div style={{ overflow: 'hidden' }}>
                <Text
                  strong
                  style={{
                    color: '#fff',
                    fontSize: 13,
                    display: 'block',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: 120,
                  }}
                >
                  {user?.name || 'User'}
                </Text>
                <Text
                  style={{
                    color: 'rgba(255,255,255,0.5)',
                    fontSize: 11,
                    display: 'block',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {user?.roles?.[0]?.name || 'Editor'}
                </Text>
              </div>
            )}
          </div>
        </Dropdown>
      </Sider>

      <Layout style={{ marginLeft: collapsed ? 80 : 200, transition: 'margin-left 0.2s' }}>
        <Header
          style={{
            padding: '0 24px',
            background: colorBgContainer,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
            position: 'sticky',
            top: 0,
            zIndex: 10,
          }}
        >
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 16, width: 48, height: 48 }}
          />
          <Badge count={unreadCount} size="small" onClick={() => navigate('/notifications')} style={{ cursor: 'pointer' }}>
            <BellOutlined style={{ fontSize: 18, cursor: 'pointer' }} />
          </Badge>
        </Header>
        <Content
          style={{
            margin: 24,
            padding: 24,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
            minHeight: 280,
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}