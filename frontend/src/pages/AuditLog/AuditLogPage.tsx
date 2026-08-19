import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  Table,
  Input,
  Select,
  Tag,
  Typography,
  Row,
  Col,
  Button,
  Descriptions,
  Drawer,
  Empty,
  Space,
  DatePicker,
} from 'antd'
import {
  SearchOutlined,
  ReloadOutlined,
  InfoCircleOutlined,
  ExportOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import 'dayjs/locale/id'

import { useAuditLogs } from '@/api/useAuditLogs'
import { useVendors, useLocations, useBrands, useSubClassifications } from '@/api/useMasterData'
import { useUsers } from '@/api/useUsers'
import type { AuditLog } from '@/types'

dayjs.locale('id')

const { Title, Text } = Typography
const { Option } = Select
const { RangePicker } = DatePicker

const LOG_NAME_LABELS: Record<string, string> = {
  physical_asset: 'Aset Physical',
  'physical-asset': 'Aset Physical',
  server_asset: 'Aset Server',
  'server-asset': 'Aset Server',
  license_asset: 'Aset Lisensi',
  'license-asset': 'Aset Lisensi',
  notebook_asset: 'Aset Notebook',
  'notebook-asset': 'Aset Notebook',
  software_app_asset: 'Aset Software/Aplikasi',
  'software-app-asset': 'Aset Software/Aplikasi',
  maintenance_schedule: 'Jadwal Pemeliharaan',
  'maintenance-schedule': 'Jadwal Pemeliharaan',
  maintenance_log: 'Log Pemeliharaan',
  'maintenance-log': 'Log Pemeliharaan',
  disposal_checklist: 'Disposal Checklist',
  'disposal-checklist': 'Disposal Checklist',
}

const MODULE_OPTIONS = [
  { value: 'notebook-asset', label: 'Aset Notebook' },
  { value: 'physical-asset', label: 'Aset Physical' },
  { value: 'server-asset', label: 'Aset Server' },
  { value: 'license-asset', label: 'Aset Lisensi' },
  { value: 'software-app-asset', label: 'Aset Software/Aplikasi' },
  { value: 'maintenance-schedule', label: 'Jadwal Pemeliharaan' },
  { value: 'maintenance-log', label: 'Log Pemeliharaan' },
  { value: 'disposal-checklist', label: 'Disposal Checklist' },
]

const FIELD_LABELS: Record<string, string> = {
  // Notebook
  asset_no: 'Nomor Aset',
  device_type: 'Tipe Perangkat',
  user_name: 'Pengguna / Pemegang',
  employee_id: 'ID Karyawan',
  position: 'Jabatan',
  division: 'Divisi',
  serial_number: 'Serial Number',
  mac_address: 'MAC Address',
  os: 'Sistem Operasi',
  processor: 'Processor',
  ram: 'RAM',
  storage: 'Penyimpanan (Storage)',
  brand_id: 'Merk / Brand',
  vendor_id: 'Vendor',
  location_id: 'Lokasi',
  sub_classification_id: 'Sub-Klasifikasi',
  status: 'Status Operasional',
  condition: 'Kondisi',
  contract_start_date: 'Tanggal Mulai Kontrak',
  contract_end_date: 'Tanggal Akhir Kontrak',
  activation_date: 'Tanggal Aktivasi',
  bast_no: 'Nomor BAST',
  notes: 'Catatan',

  // Physical & Server
  asset_name: 'Nama Aset',
  model: 'Model',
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
  confidentiality: 'Kerahasiaan (Confidentiality)',
  integrity: 'Integritas (Integrity)',
  availability: 'Ketersediaan (Availability)',
}

const IGNORED_KEYS = ['updated_at', 'created_at', 'deleted_at', 'remember_token', 'password', 'admin_password', 'email_verified_at']

function getSubjectIdentity(log: AuditLog): { name: string; subtitle?: string; no?: string } {
  const subj = log.subject
  const props = (log.properties || {}) as Record<string, any>
  const attrs = (props.attributes || {}) as Record<string, any>
  const old = (props.old || {}) as Record<string, any>

  // 1. Direct polymorphic subject relation
  if (subj) {
    const name = subj.device_type || subj.asset_name || subj.software_name || subj.hostname || subj.name || subj.asset_no
    const no = subj.asset_no || subj.serial_number || subj.license_number
    const extra = subj.user_name
      ? `Pemegang: ${subj.user_name}`
      : subj.ip_address
        ? `IP: ${subj.ip_address}`
        : subj.brand || subj.model || subj.sub_classification?.name
    if (name) {
      return { name, subtitle: extra, no }
    }
  }

  // 2. Snapshot properties in log
  const name =
    attrs.device_type || old.device_type ||
    attrs.asset_name || old.asset_name ||
    attrs.software_name || old.software_name ||
    attrs.hostname || old.hostname ||
    attrs.name || old.name ||
    attrs.asset_no || old.asset_no

  const no =
    attrs.asset_no || old.asset_no ||
    attrs.serial_number || old.serial_number ||
    attrs.license_number || old.license_number

  const extra =
    (attrs.user_name || old.user_name)
      ? `Pemegang: ${attrs.user_name || old.user_name}`
      : (attrs.ip_address || old.ip_address)
        ? `IP: ${attrs.ip_address || old.ip_address}`
        : (attrs.brand || old.brand || attrs.model || old.model)

  if (name) {
    return { name, subtitle: extra, no }
  }

  if (no) {
    return { name: no, subtitle: extra }
  }

  const moduleLabel = (log.log_name && LOG_NAME_LABELS[log.log_name]) || (log.subject_type ? log.subject_type.split('\\').pop() : 'Aset')
  return { name: `${moduleLabel} #${log.subject_id ?? log.id}` }
}

function getAssetRoute(log: AuditLog): string | null {
  if (!log.subject_id) return null

  const logName = (log.log_name || '').toLowerCase()
  const subjectType = (log.subject_type || '').toLowerCase()

  if (logName.includes('notebook') || subjectType.includes('notebook')) {
    return `/notebook-assets?id=${log.subject_id}`
  }
  if (logName.includes('physical') || subjectType.includes('physical')) {
    return `/physical-assets?id=${log.subject_id}`
  }
  if (logName.includes('server') || subjectType.includes('server')) {
    return `/server-assets?id=${log.subject_id}`
  }
  if (logName.includes('license') || subjectType.includes('license')) {
    return `/license-assets?id=${log.subject_id}`
  }
  if (logName.includes('software') || subjectType.includes('software')) {
    return `/software-assets?id=${log.subject_id}`
  }

  return null
}

export default function AuditLogPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [logNameFilter, setLogNameFilter] = useState<string | undefined>()
  const [userFilter, setUserFilter] = useState<string | number | undefined>()
  const [eventFilter, setEventFilter] = useState<string | undefined>()
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null)

  const { data, isLoading } = useAuditLogs({
    page,
    per_page: pageSize,
    log_name: logNameFilter,
    causer_id: userFilter ? (userFilter === 'system' ? ('system' as any) : Number(userFilter)) : undefined,
    event: eventFilter,
    start_date: dateRange?.[0] ? dateRange[0].format('YYYY-MM-DD') : undefined,
    end_date: dateRange?.[1] ? dateRange[1].format('YYYY-MM-DD') : undefined,
  })

  const { data: usersData } = useUsers()
  const { data: vendorsData } = useVendors()
  const { data: locationsData } = useLocations()
  const { data: brandsData } = useBrands()
  const { data: subClassData } = useSubClassifications()

  const users = Array.isArray(usersData) ? usersData : usersData?.data ?? []
  const vendors = Array.isArray(vendorsData) ? vendorsData : vendorsData?.data ?? []
  const locations = Array.isArray(locationsData) ? locationsData : locationsData?.data ?? []
  const brands = Array.isArray(brandsData) ? brandsData : brandsData?.data ?? []
  const subClasses = Array.isArray(subClassData) ? subClassData : subClassData?.data ?? []

  const formatValue = (key: string, val: any) => {
    if (val === undefined || val === null || val === '') return '-'

    if (key.includes('password')) {
      return '••••••••'
    }

    if (key === 'is_virtual' || key === 'is_checklist') {
      return val === true || val === 1 || val === '1' ? 'Ya' : 'Tidak'
    }

    if (key === 'value' && !isNaN(Number(val))) {
      return `Rp ${Number(val).toLocaleString('id-ID')}`
    }

    if (['confidentiality', 'integrity', 'availability'].includes(key)) {
      return `${val} / 3`
    }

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

  const logs: AuditLog[] = data?.data ?? []
  const total = data?.total ?? 0

  const filteredLogs = logs.filter((log) => {
    if (dateRange && dateRange[0] && dateRange[1]) {
      const logDate = dayjs(log.created_at)
      if (logDate.isBefore(dateRange[0].startOf('day')) || logDate.isAfter(dateRange[1].endOf('day'))) {
        return false
      }
    }

    if (!search) return true
    const term = search.toLowerCase()
    const identity = getSubjectIdentity(log)
    const resolvedUser = log.causer || (log.causer_id ? users.find((u: any) => u.id === log.causer_id) : null)
    return (
      log.description.toLowerCase().includes(term) ||
      resolvedUser?.name?.toLowerCase().includes(term) ||
      resolvedUser?.email?.toLowerCase().includes(term) ||
      identity.name.toLowerCase().includes(term) ||
      (identity.no && identity.no.toLowerCase().includes(term)) ||
      (identity.subtitle && identity.subtitle.toLowerCase().includes(term)) ||
      (log.log_name && (LOG_NAME_LABELS[log.log_name] ?? log.log_name).toLowerCase().includes(term))
    )
  })

  const displayLogs = eventFilter
    ? filteredLogs.filter((l) => l.event === eventFilter)
    : filteredLogs

  const resetFilters = () => {
    setSearch('')
    setLogNameFilter(undefined)
    setUserFilter(undefined)
    setEventFilter(undefined)
    setDateRange(null)
    setPage(1)
  }

  const openDetail = (log: AuditLog) => {
    setSelectedLog(log)
    setDrawerOpen(true)
  }

  const columns: ColumnsType<AuditLog> = [
    {
      title: 'No',
      width: 50,
      align: 'center',
      render: (_, __, index) => (page - 1) * pageSize + index + 1,
    },
    {
      title: 'Waktu',
      dataIndex: 'created_at',
      width: 155,
      render: (val: string) => (
        <div style={{ fontSize: 13, color: '#1f2937' }}>
          {dayjs(val).format('DD MMM YYYY')}
          <span style={{ fontSize: 11, color: '#6b7280', marginLeft: 6 }}>
            {dayjs(val).format('HH:mm:ss')}
          </span>
        </div>
      ),
      sorter: (a, b) =>
        dayjs(a.created_at).unix() - dayjs(b.created_at).unix(),
      defaultSortOrder: 'descend',
    },
    {
      title: 'User / Pelaku',
      dataIndex: ['causer', 'name'],
      width: 180,
      render: (name: string, record) => {
        const resolvedUser =
          record.causer ||
          (record.causer_id ? users.find((u: any) => String(u.id) === String(record.causer_id)) : null)
        const userName = resolvedUser?.name || record.causer?.name || name || 'System'
        const isSystem = !resolvedUser?.name && !record.causer?.name && !name

        return (
          <div>
            <div style={{ fontWeight: 600, color: isSystem ? '#4b5563' : '#111827', fontSize: 13 }}>
              {userName}
            </div>
            <div style={{ fontSize: 11.5, color: '#6b7280' }}>
              {resolvedUser?.email || (isSystem ? 'Otomatis Sistem' : '-')}
            </div>
          </div>
        )
      },
    },
    {
      title: 'Event',
      dataIndex: 'event',
      width: 95,
      align: 'center',
      render: (event: string) => {
        const ev = event?.toLowerCase()
        const bg = ev === 'created' ? '#f0fdf4' : ev === 'updated' ? '#f0f9ff' : '#fef2f2'
        const color = ev === 'created' ? '#15803d' : ev === 'updated' ? '#0369a1' : '#b91c1c'
        const border = ev === 'created' ? '#bbf7d0' : ev === 'updated' ? '#bae6fd' : '#fecaca'

        return (
          <span
            style={{
              display: 'inline-block',
              padding: '1px 8px',
              borderRadius: 4,
              fontSize: 11,
              fontWeight: 600,
              background: bg,
              color: color,
              border: `1px solid ${border}`,
              letterSpacing: '0.3px',
            }}
          >
            {event?.toUpperCase() ?? '-'}
          </span>
        )
      },
    },
    {
      title: 'Modul',
      dataIndex: 'log_name',
      width: 150,
      render: (logName: string) => (
        <span style={{ fontSize: 13, color: '#374151' }}>
          {LOG_NAME_LABELS[logName] ?? logName ?? '-'}
        </span>
      ),
    },
    {
      title: 'Identitas / Nama Aset',
      key: 'asset_identity',
      width: 230,
      render: (_, record) => {
        const identity = getSubjectIdentity(record)
        const targetRoute = getAssetRoute(record)
        return (
          <div>
            <div
              onClick={() => targetRoute && navigate(targetRoute)}
              style={{
                fontWeight: 600,
                color: targetRoute ? '#2563eb' : '#111827',
                cursor: targetRoute ? 'pointer' : 'default',
                fontSize: 13,
              }}
            >
              {identity.name}
            </div>
            <div style={{ fontSize: 11.5, color: '#6b7280', marginTop: 1 }}>
              {identity.no && <span style={{ fontFamily: 'monospace', color: '#4b5563' }}>{identity.no}</span>}
              {identity.no && identity.subtitle && <span> • </span>}
              {identity.subtitle && <span>{identity.subtitle}</span>}
            </div>
          </div>
        )
      },
    },
    {
      title: 'Perubahan',
      dataIndex: 'properties',
      width: 140,
      render: (props: Record<string, unknown>, record) => {
        if (record.event === 'created') {
          const attrs = (props?.attributes ?? {}) as Record<string, unknown>
          const keys = Object.keys(attrs).filter((k) => !IGNORED_KEYS.includes(k))
          if (keys.length === 0) return <span style={{ color: '#9ca3af' }}>-</span>
          return (
            <span style={{ fontSize: 12, color: '#059669', fontWeight: 500 }}>
              +{keys.length} field baru
            </span>
          )
        }
        const dirty = (props?.old ?? {}) as Record<string, unknown>
        const keys = Object.keys(dirty).filter((k) => !IGNORED_KEYS.includes(k))
        if (keys.length === 0) return <span style={{ color: '#9ca3af' }}>-</span>
        return (
          <span style={{ fontSize: 12, color: '#d97706', fontWeight: 500 }}>
            ~ {keys.length} field diubah
          </span>
        )
      },
    },
    {
      title: 'Aksi',
      width: 75,
      align: 'center',
      render: (_, record) => (
        <Button
          size="small"
          onClick={() => openDetail(record)}
          style={{ fontSize: 12, borderRadius: 4, height: 26, padding: '0 8px' }}
        >
          Detail
        </Button>
      ),
    },
  ]

  return (
    <div>
      <Title level={4} style={{ marginBottom: 16 }}>
        Log Aktivitas Sistem
      </Title>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[12, 12]}>
          <Col xs={24} sm={12} md={6}>
            <Input
              placeholder="Cari nama aset, nomor, user..."
              prefix={<SearchOutlined />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <RangePicker
              value={dateRange}
              onChange={(dates) => {
                setDateRange(dates as any)
                setPage(1)
              }}
              format="DD/MM/YYYY"
              placeholder={['Dari Tanggal', 'Sampai Tanggal']}
              style={{ width: '100%' }}
              presets={[
                { label: 'Hari Ini', value: [dayjs().startOf('day'), dayjs().endOf('day')] },
                { label: '7 Hari Terakhir', value: [dayjs().subtract(7, 'day').startOf('day'), dayjs().endOf('day')] },
                { label: '30 Hari Terakhir', value: [dayjs().subtract(30, 'day').startOf('day'), dayjs().endOf('day')] },
                { label: 'Bulan Ini', value: [dayjs().startOf('month'), dayjs().endOf('month')] },
                { label: 'Bulan Lalu', value: [dayjs().subtract(1, 'month').startOf('month'), dayjs().subtract(1, 'month').endOf('month')] },
                { label: 'Tahun Ini', value: [dayjs().startOf('year'), dayjs().endOf('year')] },
              ]}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="Filter Modul Aset"
              value={logNameFilter}
              onChange={(v) => {
                setLogNameFilter(v)
                setPage(1)
              }}
              allowClear
              style={{ width: '100%' }}
            >
              {MODULE_OPTIONS.map((item) => (
                <Option key={item.value} value={item.value}>
                  {item.label}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="Filter User / Pelaku"
              value={userFilter}
              onChange={(v) => {
                setUserFilter(v)
                setPage(1)
              }}
              allowClear
              style={{ width: '100%' }}
            >
              <Option value="system">
                System (Sistem)
              </Option>
              {users.map((u: any) => (
                <Option key={u.id} value={u.id}>
                  {u.name}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={16} sm={8} md={2}>
            <Select
              placeholder="Event"
              value={eventFilter}
              onChange={(v) => {
                setEventFilter(v)
                setPage(1)
              }}
              allowClear
              style={{ width: '100%' }}
            >
              <Option value="created">Created</Option>
              <Option value="updated">Updated</Option>
              <Option value="deleted">Deleted</Option>
            </Select>
          </Col>
          <Col xs={8} sm={4} md={2}>
            <Button icon={<ReloadOutlined />} onClick={resetFilters} block>
              Reset
            </Button>
          </Col>
        </Row>
      </Card>

      <Card>
        <Table
          columns={columns}
          dataSource={displayLogs}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: page,
            pageSize,
            total,
            showSizeChanger: true,
            showTotal: (t) => `Total ${t} riwayat log`,
            onChange: (p, ps) => {
              setPage(p)
              setPageSize(ps)
            },
          }}
          scroll={{ x: 1100 }}
          locale={{ emptyText: <Empty description="Belum ada log aktivitas yang tercatat" /> }}
        />
      </Card>

      {/* Detail Drawer */}
      <Drawer
        title={
          selectedLog ? (
            <Space>
              <InfoCircleOutlined style={{ color: '#1890ff' }} />
              <span>Detail Log Aktivitas #{selectedLog.id}</span>
            </Space>
          ) : (
            'Detail Log Aktivitas'
          )
        }
        width={720}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        destroyOnClose
      >
        {selectedLog && (() => {
          const identity = getSubjectIdentity(selectedLog)
          const resolvedUser =
            selectedLog.causer ||
            (selectedLog.causer_id ? users.find((u: any) => String(u.id) === String(selectedLog.causer_id)) : null)
          const userName = resolvedUser?.name || selectedLog.causer?.name || 'System'

          const props = (selectedLog.properties || {}) as Record<string, any>
          const attributes = (props.attributes || {}) as Record<string, any>
          const oldProps = (props.old || {}) as Record<string, any>
          const isSpatie = Object.keys(attributes).length > 0
          const targetObj = isSpatie ? attributes : props
          const changedKeys = Object.keys(targetObj).filter((k) => !IGNORED_KEYS.includes(k))

          return (
            <div>
              {/* Header Box: Identitas Aset */}
              <Card
                size="small"
                style={{
                  marginBottom: 16,
                  backgroundColor: '#f0f5ff',
                  borderColor: '#adc6ff',
                  borderRadius: 8,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: 12, color: '#595959', marginBottom: 2 }}>ASET YANG DIPROSES:</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: '#1d39c4' }}>
                      {identity.name}
                    </div>
                    {(identity.no || identity.subtitle) && (
                      <div style={{ marginTop: 4, display: 'flex', gap: 8, alignItems: 'center' }}>
                        {identity.no && <Tag color="blue">{identity.no}</Tag>}
                        {identity.subtitle && <Text type="secondary">{identity.subtitle}</Text>}
                      </div>
                    )}
                  </div>
                  {getAssetRoute(selectedLog) && (
                    <Button
                      type="primary"
                      icon={<ExportOutlined />}
                      onClick={() => {
                        const target = getAssetRoute(selectedLog)
                        if (target) {
                          setDrawerOpen(false)
                          navigate(target)
                        }
                      }}
                      style={{ borderRadius: 6, fontWeight: 600 }}
                    >
                      Buka Aset ➔
                    </Button>
                  )}
                </div>
              </Card>

              <Descriptions bordered column={2} size="small" style={{ marginBottom: 16 }}>
                <Descriptions.Item label="Waktu">
                  {dayjs(selectedLog.created_at).format('DD MMMM YYYY HH:mm:ss')}
                </Descriptions.Item>
                <Descriptions.Item label="Event">
                  <span style={{ fontWeight: 600, textTransform: 'uppercase' }}>
                    {selectedLog.event ?? '-'}
                  </span>
                </Descriptions.Item>
                <Descriptions.Item label="Pelaku (User)">
                  <strong>{userName}</strong>
                </Descriptions.Item>
                <Descriptions.Item label="Email Pelaku">
                  {resolvedUser?.email || selectedLog.causer?.email || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Modul">
                  {LOG_NAME_LABELS[selectedLog.log_name ?? ''] ?? selectedLog.log_name ?? '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Subject ID">
                  {selectedLog.subject_id ?? '-'}
                </Descriptions.Item>
              </Descriptions>

              <div style={{ marginTop: 20 }}>
                <Title level={5} style={{ marginBottom: 10 }}>
                  Rincian Nilai Perubahan:
                </Title>

                {changedKeys.length === 0 ? (
                  <Empty description="Tidak ada detail kolom yang tercatat" style={{ margin: '20px 0' }} />
                ) : (
                  <div style={{ overflowX: 'auto', border: '1px solid #f0f0f0', borderRadius: 6 }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                          <th style={{ padding: '10px 12px', textAlign: 'left', width: '35%' }}>Nama Kolom / Field</th>
                          <th style={{ padding: '10px 12px', textAlign: 'left', color: '#cf1322', width: '32%' }}>Data Sebelum</th>
                          <th style={{ padding: '10px 12px', textAlign: 'left', color: '#389e0d', width: '33%' }}>Data Sesudah</th>
                        </tr>
                      </thead>
                      <tbody>
                        {changedKeys.map((key) => {
                          const label = FIELD_LABELS[key] || key
                          const oldVal = formatValue(key, isSpatie ? oldProps[key] : '-')
                          const newVal = formatValue(key, targetObj[key])

                          return (
                            <tr key={key} style={{ borderBottom: '1px solid #f0f0f0' }}>
                              <td style={{ padding: '8px 12px', fontWeight: 600, color: '#434343' }}>
                                {label}
                                {FIELD_LABELS[key] && <div style={{ fontSize: 11, color: '#bfbfbf', fontWeight: 400 }}>({key})</div>}
                              </td>
                              <td style={{ padding: '8px 12px' }}>
                                {oldVal !== '-' ? (
                                  <Tag color="error" style={{ margin: 0, whiteSpace: 'normal', textDecoration: 'line-through' }}>
                                    {oldVal}
                                  </Tag>
                                ) : (
                                  <span style={{ color: '#bfbfbf' }}>-</span>
                                )}
                              </td>
                              <td style={{ padding: '8px 12px' }}>
                                <Tag color="success" style={{ margin: 0, whiteSpace: 'normal' }}>
                                  {newVal}
                                </Tag>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )
        })()}
      </Drawer>
    </div>
  )
}
