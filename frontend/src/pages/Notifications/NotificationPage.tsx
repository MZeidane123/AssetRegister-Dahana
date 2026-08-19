import { BellOutlined } from '@ant-design/icons'
import { Badge, Button, Card, List, Pagination, Typography } from 'antd'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/id'

import { useMarkAllAsRead, useMarkAsRead, useNotifications } from '../../api/useNotifications'

dayjs.extend(relativeTime)
dayjs.locale('id')

const { Title, Text, Paragraph } = Typography

interface NotificationItem {
  id: string
  type: string
  title: string
  message: string
  read_at: string | null
  created_at: string
  data: {
    title?: string
    message?: string
    type?: string
    asset_id?: number
  }
}

export default function NotificationPage() {
  const { data, isLoading } = useNotifications()
  const markAsRead = useMarkAsRead()
  const markAllAsRead = useMarkAllAsRead()

  const notifications: NotificationItem[] = data?.data ?? []
  const total = data?.total ?? 0
  const currentPage = data?.current_page ?? 1

  const handleMarkAsRead = (id: string) => {
    markAsRead.mutate(id)
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>Notifikasi</Title>
        <Button onClick={() => markAllAsRead.mutate()} loading={markAllAsRead.isPending}>
          Tandai Semua Dibaca
        </Button>
      </div>

      <Card>
        <List
          loading={isLoading}
          dataSource={notifications}
          locale={{ emptyText: 'Belum ada notifikasi' }}
          renderItem={(item: NotificationItem) => {
            const isUnread = !item.read_at
            return (
              <List.Item
                onClick={() => handleMarkAsRead(item.id)}
                style={{ cursor: 'pointer', padding: '16px 24px' }}
              >
                <List.Item.Meta
                  avatar={
                    <Badge dot={isUnread}>
                      <BellOutlined style={{ fontSize: 20 }} />
                    </Badge>
                  }
                  title={
                    <Text strong={isUnread}>
                      {item.data?.title || 'Notifikasi'}
                    </Text>
                  }
                  description={
                    <Paragraph
                      type="secondary"
                      style={{ margin: 0 }}
                      ellipsis={{ rows: 2 }}
                    >
                      {item.data?.message || 'Tidak ada detail pesan.'}
                    </Paragraph>
                  }
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {isUnread && (
                    <Button
                      type="primary"
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleMarkAsRead(item.id)
                      }}
                    >
                      Konfirmasi
                    </Button>
                  )}
                  <span style={{ color: isUnread ? '#1890ff' : '#d9d9d9', fontSize: 10 }}>
                    ●
                  </span>
                  <Text type="secondary" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                    {dayjs(item.created_at).fromNow()}
                  </Text>
                </div>
              </List.Item>
            )
          }}
        />

        {total > 0 && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <Pagination
              current={currentPage}
              total={total}
              pageSize={10}
              showSizeChanger={false}
              onChange={(page) => {
                window.history.replaceState(null, '', `?page=${page}`)
              }}
            />
          </div>
        )}
      </Card>
    </div>
  )
}
