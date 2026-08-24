import {
  Timeline,
  Card,
  Tag,
  Typography,
  Space,
  Empty,
  Spin,
  Avatar,
} from 'antd'
import {
  EditOutlined,
  PlusCircleOutlined,
  DeleteOutlined,
  ClockCircleOutlined,
  ToolOutlined,
  CodeOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { useTechStackLogs } from '@/api/useSoftwareAppAssets'

const { Text } = Typography

interface TechStackLogTabProps {
  softwareId: number
}

const USER_COLORS = ['#1890ff', '#722ed1', '#13c2c2', '#fa8c16', '#eb2f96', '#52c41a', '#2f54eb', '#fa541c']

function getUserColor(name: string) {
  if (!name || name.toLowerCase().includes('system') || name.toLowerCase().includes('sistem')) return '#8c8c8c'
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return USER_COLORS[Math.abs(hash) % USER_COLORS.length]
}

export default function TechStackLogTab({ softwareId }: TechStackLogTabProps) {
  const { data: logs = [], isLoading } = useTechStackLogs(softwareId)

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '30px 0' }}>
        <Spin tip="Memuat riwayat tech stack..." />
      </div>
    )
  }

  return (
    <div style={{ padding: '8px 4px' }}>
      <div style={{ marginBottom: 16 }}>
        <Text strong style={{ fontSize: 14, color: '#262626' }}>
          <CodeOutlined style={{ marginRight: 8, color: '#1890ff' }} />
          Riwayat Perubahan Tech Stack
        </Text>
        <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 2 }}>
          Catatan otomatis riwayat penambahan, pengubahan, dan penghapusan teknologi pada aplikasi ini.
        </div>
      </div>

      {logs.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Belum ada riwayat perubahan teknologi pada software ini"
          style={{ padding: '20px 0' }}
        />
      ) : (
        <Timeline
          mode="left"
          items={logs.map((log) => {
            const isCreated = log.action === 'created' || (!log.action && log.description?.toLowerCase().includes('ditambahkan'))
            const isDeleted = log.action === 'deleted' || (!log.action && log.description?.toLowerCase().includes('dihapus'))
            const isUpdated = !isCreated && !isDeleted

            const dotIcon = isCreated ? (
              <PlusCircleOutlined style={{ fontSize: 16, color: '#52c41a' }} />
            ) : isDeleted ? (
              <DeleteOutlined style={{ fontSize: 16, color: '#f5222d' }} />
            ) : (
              <EditOutlined style={{ fontSize: 16, color: '#1890ff' }} />
            )

            const causerName = log.changed_by || 'Sistem / Otomatis'
            const isSystem = causerName.toLowerCase().includes('system') || causerName.toLowerCase().includes('sistem')
            const userColor = getUserColor(causerName)

            const oldValText = log.old_value
              ? `${log.old_value.tech_name}${log.old_value.version ? ' v' + log.old_value.version : ''}`
              : null

            const newValText = log.new_value
              ? `${log.new_value.tech_name}${log.new_value.version ? ' v' + log.new_value.version : ''}`
              : null

            return {
              dot: dotIcon,
              children: (
                <Card
                  size="small"
                  style={{
                    marginBottom: 12,
                    borderRadius: 8,
                    borderColor: '#e8e8e8',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                  }}
                >
                  {/* Header Row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <Space size={8}>
                      <Tag color={isCreated ? 'green' : isDeleted ? 'red' : 'blue'}>
                        {isCreated ? 'Data Dibuat' : isDeleted ? 'Data Dihapus' : 'Pembaruan Data'}
                      </Tag>

                      <Space size={4}>
                        <Avatar
                          size={20}
                          style={{
                            backgroundColor: isSystem ? '#f0f0f0' : `${userColor}20`,
                            color: userColor,
                            fontSize: 10,
                            fontWeight: 700,
                          }}
                        >
                          {isSystem ? <ToolOutlined style={{ color: '#8c8c8c' }} /> : (causerName[0]?.toUpperCase() || 'U')}
                        </Avatar>
                        <Text strong style={{ fontSize: 13, color: isSystem ? '#8c8c8c' : '#262626' }}>
                          {causerName}
                        </Text>
                      </Space>
                    </Space>

                    <Text type="secondary" style={{ fontSize: 12 }}>
                      <ClockCircleOutlined style={{ marginRight: 4 }} />
                      {dayjs(log.created_at).format('DD MMM YYYY HH:mm:ss')}
                    </Text>
                  </div>

                  {/* Body Content */}
                  {isUpdated && oldValText && newValText ? (
                    <div style={{ backgroundColor: '#fafafa', borderRadius: 6, padding: '8px 12px', border: '1px solid #f0f0f0' }}>
                      <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
                        Rincian Kolom yang Diubah:
                      </Text>
                      <div style={{ fontSize: 13, display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                        <strong style={{ minWidth: 140, color: '#555' }}>
                          {log.category_type || 'Teknologi'}:
                        </strong>
                        <Tag color="error" style={{ margin: 0, textDecoration: 'line-through' }}>
                          {oldValText}
                        </Tag>
                        <span>➔</span>
                        <Tag color="success" style={{ margin: 0 }}>
                          {newValText}
                        </Tag>
                      </div>
                    </div>
                  ) : isCreated && newValText ? (
                    <div style={{ fontSize: 13, color: '#555' }}>
                      Teknologi baru ditambahkan:{' '}
                      <strong style={{ color: '#262626' }}>
                        {log.category_type ? `${log.category_type} - ` : ''}{newValText}
                      </strong>
                    </div>
                  ) : isDeleted && oldValText ? (
                    <div style={{ fontSize: 13, color: '#555' }}>
                      Teknologi dihapus:{' '}
                      <Tag color="error" style={{ margin: 0, textDecoration: 'line-through' }}>
                        {log.category_type ? `${log.category_type} - ` : ''}{oldValText}
                      </Tag>
                    </div>
                  ) : (
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {log.description}
                    </Text>
                  )}
                </Card>
              ),
            }
          })}
        />
      )}
    </div>
  )
}
