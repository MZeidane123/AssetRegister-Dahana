import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BellOutlined,
  CheckOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons'
import {
  Badge,
  Button,
  Popover,
  List,
  Typography,
  Tag,
  Space,
  Empty,
  Divider,
} from 'antd'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/id'

import {
  useNotifications,
  useUnreadCount,
  useMarkAsRead,
  useMarkAllAsRead,
} from '@/api/useNotifications'
import {
  getNotificationRoute,
  getNotificationCategory,
  NotificationItem,
} from '@/utils/notificationUtils'

dayjs.extend(relativeTime)
dayjs.locale('id')

const { Text } = Typography

export const NotificationHeaderPopover: React.FC = () => {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const { data: unreadData } = useUnreadCount()
  const { data: notifData, isLoading } = useNotifications(1)
  const markAsRead = useMarkAsRead()
  const markAllAsRead = useMarkAllAsRead()

  const unreadCount = unreadData?.count ?? 0
  const notifications: NotificationItem[] = (notifData?.data ?? []).slice(0, 5)

  const handleOpenAsset = (item: NotificationItem) => {
    if (!item.read_at) {
      markAsRead.mutate(item.id)
    }
    setOpen(false)
    const route = getNotificationRoute(item)
    if (route) {
      navigate(route)
    } else {
      navigate('/notifications')
    }
  }

  const handleMarkAllRead = () => {
    markAllAsRead.mutate()
  }

  const content = (
    <div style={{ width: 360, maxHeight: 460, display: 'flex', flexDirection: 'column' }}>
      {/* Popover Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: 10,
          borderBottom: '1px solid #f0f0f0',
        }}
      >
        <Space>
          <BellOutlined style={{ color: '#1677ff' }} />
          <Text strong style={{ fontSize: 14 }}>Notifikasi Aset</Text>
          {unreadCount > 0 && <Badge count={unreadCount} size="small" />}
        </Space>
        {unreadCount > 0 && (
          <Button
            type="link"
            size="small"
            icon={<CheckOutlined />}
            onClick={handleMarkAllRead}
            loading={markAllAsRead.isPending}
            style={{ padding: 0, fontSize: 12 }}
          >
            Tandai Dibaca
          </Button>
        )}
      </div>

      {/* Popover List */}
      <div style={{ maxHeight: 330, overflowY: 'auto', padding: '4px 0' }}>
        {notifications.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Tidak ada notifikasi baru"
            style={{ padding: '24px 0' }}
          />
        ) : (
          <List
            dataSource={notifications}
            loading={isLoading}
            renderItem={(item) => {
              const cat = getNotificationCategory(item.data?.type)
              const route = getNotificationRoute(item)
              const isUnread = !item.read_at

              return (
                <div
                  key={item.id}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    marginBottom: 6,
                    backgroundColor: isUnread ? '#f6f9ff' : '#fafafa',
                    border: isUnread ? '1px solid #d6e4ff' : '1px solid #f0f0f0',
                    transition: 'all 0.2s ease',
                    cursor: route ? 'pointer' : 'default',
                  }}
                  onClick={() => handleOpenAsset(item)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                    <Tag color={cat.color} style={{ fontSize: 11, padding: '0 6px', margin: 0 }}>
                      {cat.label}
                    </Tag>
                    <Text type="secondary" style={{ fontSize: 11 }}>
                      {dayjs(item.created_at).fromNow()}
                    </Text>
                  </div>

                  <Text
                    strong={isUnread}
                    style={{
                      fontSize: 13,
                      display: 'block',
                      color: isUnread ? '#1f2937' : '#4b5563',
                      marginBottom: 2,
                    }}
                  >
                    {item.title || item.data?.title || 'Pemberitahuan Aset'}
                  </Text>

                  <Text
                    type="secondary"
                    ellipsis
                    style={{ fontSize: 12, display: 'block', marginBottom: 6 }}
                  >
                    {item.message || item.data?.message || '-'}
                  </Text>

                  {route && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <Button
                        type="link"
                        size="small"
                        icon={<ArrowRightOutlined />}
                        style={{ padding: 0, height: 'auto', fontSize: 12 }}
                      >
                        Lihat Detail Aset ➔
                      </Button>
                    </div>
                  )}
                </div>
              )
            }}
          />
        )}
      </div>

      <Divider style={{ margin: '8px 0' }} />

      {/* Popover Footer */}
      <div style={{ textAlign: 'center' }}>
        <Button
          type="text"
          block
          size="small"
          onClick={() => {
            setOpen(false)
            navigate('/notifications')
          }}
          style={{ color: '#1677ff', fontWeight: 500 }}
        >
          Lihat Semua Notifikasi di Pusat Kontrol
        </Button>
      </div>
    </div>
  )

  return (
    <Popover
      content={content}
      trigger="click"
      open={open}
      onOpenChange={setOpen}
      placement="bottomRight"
    >
      <Badge count={unreadCount} overflowCount={99} offset={[-4, 4]}>
        <Button
          type="text"
          shape="circle"
          icon={<BellOutlined style={{ fontSize: 18, color: '#4b5563' }} />}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 36,
            height: 36,
          }}
        />
      </Badge>
    </Popover>
  )
}
export default NotificationHeaderPopover
