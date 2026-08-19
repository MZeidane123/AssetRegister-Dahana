import React from 'react'
import { Timeline, Card, Tag, Typography, Space, Empty, Spin, Avatar } from 'antd'
import { EditOutlined, PlusCircleOutlined, DeleteOutlined, ClockCircleOutlined, ToolOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { useAuditLogs } from '../../api/useAuditLogs'
import { useVendors, useLocations, useBrands, useSubClassifications } from '../../api/useMasterData'
import { useUsers } from '../../api/useUsers'

const USER_COLORS = ['#1890ff', '#722ed1', '#13c2c2', '#fa8c16', '#eb2f96', '#52c41a', '#2f54eb', '#fa541c']

function getUserColor(name: string) {
  if (!name || name.toLowerCase().includes('system') || name.toLowerCase().includes('sistem')) return '#8c8c8c'
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return USER_COLORS[Math.abs(hash) % USER_COLORS.length]
}

const { Text } = Typography

interface AssetChangeLogTabProps {
  subjectType: string
  subjectId: number
}

const FIELD_LABELS: Record<string, string> = {
  // Common & Notebook
  device_type: 'Tipe Perangkat',
  brand: 'Brand',
  brand_id: 'Brand',
  processor: 'Processor',
  ram: 'RAM',
  storage: 'Storage',
  ms_office_type: 'Tipe MS Office',
  license_email: 'Email Lisensi',
  asset_no: 'Nomor Aset',
  serial_number: 'Serial Number',
  box_number: 'Nomor Box',
  user_name: 'Pemegang / Pengguna',
  activation_date: 'Tanggal Aktivasi',
  mac_address: 'MAC Address',
  vendor_id: 'Vendor',
  contract_end_date: 'Akhir Kontrak',
  status: 'Status',
  operating_system: 'Sistem Operasi',
  os_version: 'Versi OS',
  activation_key: 'Kunci Aktivasi',
  location_id: 'Lokasi',
  location: 'Lokasi',
  sub_classification_id: 'Sub-Klasifikasi',
  model: 'Model',
  owner: 'Pemilik / Penanggung Jawab',

  // Physical & Server
  asset_name: 'Nama Aset',
  confidentiality: 'Kerahasiaan (C)',
  integrity: 'Integritas (I)',
  availability: 'Ketersediaan (A)',
  risk_level: 'Tingkat Risiko',
  parent_id: 'Server Induk',
  is_virtual: 'Tipe Virtual',
  hostname: 'Hostname',
  management_ip: 'IP Manajemen',
  ip_public: 'IP Publik',
  port: 'Port',
  ip_dist: 'IP Distribution',
  is_checklist: 'Status Checklist',
  status_backup_config: 'Status Backup Config',
  status_banner: 'Status Banner',
  datasheet_url: 'URL Datasheet',
  po_number: 'Nomor PO',
  app_web_type: 'Web Server',
  app_db_type: 'Database Server',
  admin_user: 'Admin User',

  // License
  software_name: 'Nama Software',
  license_type: 'Tipe Lisensi',
  license_number: 'Nomor Lisensi',
  seat_count: 'Jumlah Kuota (Seats)',
  start_date: 'Tanggal Mulai',
  end_date: 'Tanggal Berakhir',

  // Software App
  ip_address: 'IP Address',
  value: 'Nilai Aset (Rp)',
  asset_status: 'Status Aset',
  last_update: 'Terakhir Diperbarui',
  bpo: 'Business Process Owner (BPO)',
  tech_stack: 'Tech Stack',
}

export const AssetChangeLogTab: React.FC<AssetChangeLogTabProps> = ({ subjectType, subjectId }) => {
  const { data, isLoading } = useAuditLogs({
    subject_type: subjectType,
    subject_id: subjectId,
    per_page: 50,
  })

  const { data: vendorsData } = useVendors()
  const { data: locationsData } = useLocations()
  const { data: brandsData } = useBrands()
  const { data: subClassData } = useSubClassifications()

  const vendors = Array.isArray(vendorsData) ? vendorsData : vendorsData?.data ?? []
  const locations = Array.isArray(locationsData) ? locationsData : locationsData?.data ?? []
  const brands = Array.isArray(brandsData) ? brandsData : brandsData?.data ?? []
  const subClasses = Array.isArray(subClassData) ? subClassData : subClassData?.data ?? []

  const formatValue = (key: string, val: any) => {
    if (val === undefined || val === null || val === '') return '(Kosong)'

    // Proteksi keamanan: Mask password jika ada
    if (key.includes('password')) {
      return '••••••••'
    }

    // Format boolean / flag
    if (key === 'is_virtual' || key === 'is_checklist') {
      return val === true || val === 1 || val === '1' ? 'Ya' : 'Tidak'
    }

    // Format nilai mata uang (Capex)
    if (key === 'value' && !isNaN(Number(val))) {
      return `Rp ${Number(val).toLocaleString('id-ID')}`
    }

    // Format skala CIA (1-3)
    if (['confidentiality', 'integrity', 'availability'].includes(key)) {
      return `${val} / 3`
    }

    // Format tanggal jika merupakan field tanggal atau format ISO date
    if (key.includes('date') || key.includes('_at') || (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val))) {
      const parsed = dayjs(val)
      if (parsed.isValid()) {
        return parsed.format('DD MMM YYYY')
      }
    }

    if (key === 'vendor_id') {
      const v = vendors.find((item: any) => String(item.id) === String(val))
      return v ? v.name : `Vendor #${val}`
    }
    if (key === 'location_id') {
      const loc = locations.find((item: any) => String(item.id) === String(val))
      return loc ? loc.name : `Lokasi #${val}`
    }
    if (key === 'brand_id') {
      const b = brands.find((item: any) => String(item.id) === String(val))
      return b ? b.name : `Brand #${val}`
    }
    if (key === 'sub_classification_id') {
      const s = subClasses.find((item: any) => String(item.id) === String(val))
      return s ? s.name : `Sub-Klasifikasi #${val}`
    }
    return String(val)
  }

  const { data: usersData } = useUsers()
  const users = Array.isArray(usersData) ? usersData : usersData?.data ?? []

  const logs = data?.data ?? []

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 0' }}>
        <Spin tip="Memuat riwayat perubahan..." />
      </div>
    )
  }

  if (!logs || logs.length === 0) {
    return (
      <Empty
        description="Belum ada riwayat pembaruan/perubahan pada data aset ini."
        style={{ padding: '30px 0' }}
      />
    )
  }

  const IGNORED_KEYS = ['updated_at', 'created_at', 'deleted_at', 'remember_token', 'password', 'admin_password', 'email_verified_at']

  return (
    <div style={{ padding: '8px 4px' }}>
      <Timeline
        mode="left"
        items={logs.map((log: any) => {
          const isCreated = log.description === 'created' || log.event === 'created'
          const isDeleted = log.description === 'deleted' || log.event === 'deleted'
          const isUpdated = log.description === 'updated' || log.event === 'updated'

          const dotIcon = isCreated ? (
            <PlusCircleOutlined style={{ fontSize: 16, color: '#52c41a' }} />
          ) : isDeleted ? (
            <DeleteOutlined style={{ fontSize: 16, color: '#f5222d' }} />
          ) : (
            <EditOutlined style={{ fontSize: 16, color: '#1890ff' }} />
          )

          const oldValues = log.properties?.old || {}
          const newValues = log.properties?.attributes || {}
          const changedKeys = Object.keys(newValues).filter((k) => !IGNORED_KEYS.includes(k))

          const resolvedUser =
            log.causer ||
            (log.causer_id ? users.find((u: any) => String(u.id) === String(log.causer_id)) : null)
          const causerName = resolvedUser?.name || log.causer?.name || 'Sistem / Otomatis'
          const isSystem = !resolvedUser?.name && !log.causer?.name
          const userColor = getUserColor(causerName)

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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <Space size={8}>
                    <Tag color={isCreated ? 'green' : isDeleted ? 'red' : 'blue'}>
                      {isCreated ? 'Data Dibuat' : isDeleted ? 'Data Dihapus' : 'Pembaruan Data'}
                    </Tag>
                    <Space size={4}>
                      <Avatar size={20} style={{ backgroundColor: isSystem ? '#f0f0f0' : `${userColor}20`, color: userColor, fontSize: 10, fontWeight: 700 }}>
                        {isSystem ? <ToolOutlined style={{ color: '#8c8c8c' }} /> : (causerName[0]?.toUpperCase() || 'U')}
                      </Avatar>
                      <Text strong style={{ fontSize: 13, color: isSystem ? '#8c8c8c' : '#262626' }}>
                        {causerName}
                      </Text>
                      {resolvedUser?.roles?.[0]?.name && (
                        <Tag color="blue" style={{ fontSize: 10, margin: 0, padding: '0 4px', lineHeight: '16px' }}>
                          {resolvedUser.roles[0].name}
                        </Tag>
                      )}
                    </Space>
                  </Space>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    <ClockCircleOutlined style={{ marginRight: 4 }} />
                    {dayjs(log.created_at).format('DD MMM YYYY HH:mm:ss')}
                  </Text>
                </div>

                {isUpdated && changedKeys.length > 0 ? (
                  <div style={{ backgroundColor: '#fafafa', borderRadius: 6, padding: '8px 12px', border: '1px solid #f0f0f0' }}>
                    <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
                      Rincian Kolom yang Diubah:
                    </Text>
                    {changedKeys.map((key) => {
                      const label = FIELD_LABELS[key] || key
                      const oldVal = formatValue(key, oldValues[key])
                      const newVal = formatValue(key, newValues[key])

                      return (
                        <div key={key} style={{ fontSize: 13, marginBottom: 4, display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                          <strong style={{ minWidth: 140, color: '#555' }}>{label}:</strong>
                          <Tag color="error" style={{ margin: 0, textDecoration: 'line-through' }}>{oldVal}</Tag>
                          <span>➔</span>
                          <Tag color="success" style={{ margin: 0 }}>{newVal}</Tag>
                        </div>
                      )
                    })}
                  </div>
                ) : isCreated ? (
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Aset pertama kali didaftarkan ke dalam sistem.
                  </Text>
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
    </div>
  )
}

export default AssetChangeLogTab
