import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  BellOutlined,
  CheckOutlined,
  ArrowRightOutlined,
  SearchOutlined,
  FieldTimeOutlined,
  DeleteOutlined,
  ClearOutlined,
  CheckSquareOutlined,
  CloseOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons'
import {
  Button,
  Card,
  List,
  Pagination,
  Typography,
  Tag,
  Segmented,
  Input,
  Tooltip,
  Checkbox,
  Popconfirm,
  Modal,
  Select,
  Space,
  message,
} from 'antd'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/id'

import {
  useMarkAllAsRead,
  useMarkAsRead,
  useNotifications,
  useDeleteNotification,
  useBulkDeleteNotifications,
  useCleanNotifications,
} from '../../api/useNotifications'
import { useAuthStore } from '@/stores/authStore'
import {
  getNotificationRoute,
  getNotificationCategory,
  NotificationItem,
} from '@/utils/notificationUtils'

dayjs.extend(relativeTime)
dayjs.locale('id')

const { Title, Text, Paragraph } = Typography
const { Option } = Select

export default function NotificationPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialPage = parseInt(searchParams.get('page') || '1', 10)

  const [page, setPage] = useState(initialPage)
  const [filterType, setFilterType] = useState<string>('all')
  const [searchText, setSearchText] = useState<string>('')
  
  // Mode Seleksi / Kelola
  const [isSelectMode, setIsSelectMode] = useState<boolean>(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  // Modal Pembersihan
  const [cleanModalOpen, setCleanModalOpen] = useState(false)
  const [cleanDays, setCleanDays] = useState<number>(90)
  const [cleanOnlyRead, setCleanOnlyRead] = useState<boolean>(true)

  const user = useAuthStore((state) => state.user)
  const isAdmin = user?.roles?.some((r) => r.name === 'Admin IT' || r.name === 'Super Admin') ?? false

  const { data, isLoading } = useNotifications(page)
  const markAsRead = useMarkAsRead()
  const markAllAsRead = useMarkAllAsRead()
  const deleteMutation = useDeleteNotification()
  const bulkDeleteMutation = useBulkDeleteNotifications()
  const cleanMutation = useCleanNotifications()

  const rawNotifications: NotificationItem[] = data?.data ?? []
  const total = data?.total ?? 0

  const handleItemClick = (item: NotificationItem) => {
    if (isSelectMode) {
      handleToggleSelect(item.id, !selectedIds.includes(item.id))
      return
    }

    if (!item.read_at) {
      markAsRead.mutate(item.id)
    }

    const route = getNotificationRoute(item)
    if (route) {
      navigate(route)
    }
  }

  // Filter
  const filteredNotifications = rawNotifications.filter((item) => {
    const isUnread = !item.read_at
    const category = item.data?.type || ''
    const title = (item.data?.title || '').toLowerCase()
    const msg = (item.data?.message || '').toLowerCase()
    const search = searchText.toLowerCase().trim()

    if (filterType === 'unread' && !isUnread) return false
    if (filterType === 'license' && !category.includes('license')) return false
    if (filterType === 'notebook' && !category.includes('notebook')) return false
    if (filterType === 'maintenance' && !category.includes('maintenance')) return false

    if (search && !title.includes(search) && !msg.includes(search)) return false

    return true
  })

  // Checkbox handlers
  const handleToggleSelect = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id])
    } else {
      setSelectedIds((prev) => prev.filter((item) => item !== id))
    }
  }

  const allFilteredIds = filteredNotifications.map((n) => n.id)
  const isAllSelected = allFilteredIds.length > 0 && allFilteredIds.every((id) => selectedIds.includes(id))

  const handleToggleSelectAll = (checked: boolean) => {
    if (checked) {
      const combined = Array.from(new Set([...selectedIds, ...allFilteredIds]))
      setSelectedIds(combined)
    } else {
      setSelectedIds((prev) => prev.filter((id) => !allFilteredIds.includes(id)))
    }
  }

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return
    try {
      await bulkDeleteMutation.mutateAsync(selectedIds)
      message.success(`${selectedIds.length} notifikasi berhasil dihapus`)
      setSelectedIds([])
      setIsSelectMode(false)
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Gagal menghapus notifikasi')
    }
  }

  const handleDeleteSingle = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id)
      message.success('Notifikasi berhasil dihapus')
      setSelectedIds((prev) => prev.filter((item) => item !== id))
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Gagal menghapus notifikasi')
    }
  }

  const handleExecuteClean = async () => {
    try {
      const res = await cleanMutation.mutateAsync({ days: cleanDays, only_read: cleanOnlyRead })
      message.success(res?.message || 'Pembersihan notifikasi selesai')
      setCleanModalOpen(false)
      setSelectedIds([])
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Gagal membersihkan data')
    }
  }

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div>
          <Title level={4} style={{ margin: 0 }}>
            Pusat Notifikasi
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Kelola peringatan kedaluwarsa aset, perpanjangan kontrak, dan jadwal pemeliharaan
          </Text>
        </div>

        <Space wrap size={8}>
          {isAdmin && !isSelectMode && (
            <Button
              icon={<CheckSquareOutlined />}
              onClick={() => setIsSelectMode(true)}
            >
              Pilih / Hapus Notifikasi
            </Button>
          )}

          {isAdmin && isSelectMode && (
            <Button
              icon={<CloseOutlined />}
              onClick={() => {
                setIsSelectMode(false)
                setSelectedIds([])
              }}
            >
              Selesai Memilih
            </Button>
          )}

          {isAdmin && (
            <Button
              icon={<ClearOutlined />}
              onClick={() => setCleanModalOpen(true)}
            >
              Pembersihan Data Lama
            </Button>
          )}

          <Button
            type="primary"
            ghost
            icon={<CheckOutlined />}
            onClick={() => markAllAsRead.mutate()}
            loading={markAllAsRead.isPending}
          >
            Tandai Semua Dibaca
          </Button>
        </Space>
      </div>

      {/* Baris Aksi Mode Seleksi */}
      {isAdmin && isSelectMode && (
        <Card
          size="small"
          style={{
            marginBottom: 16,
            borderRadius: 6,
            background: '#fafafa',
            border: '1px solid #e2e8f0',
            boxShadow: 'none',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Checkbox
                checked={isAllSelected}
                indeterminate={selectedIds.length > 0 && !isAllSelected && allFilteredIds.some((id) => selectedIds.includes(id))}
                onChange={(e) => handleToggleSelectAll(e.target.checked)}
              >
                <span style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>
                  Pilih Semua ({filteredNotifications.length})
                </span>
              </Checkbox>
              <Tag color="blue" style={{ fontSize: 12, fontWeight: 500 }}>
                {selectedIds.length} Dipilih
              </Tag>
            </div>

            <Space size={8}>
              <Button
                size="small"
                onClick={() => setSelectedIds([])}
                disabled={selectedIds.length === 0}
              >
                Kosongkan
              </Button>
              <Popconfirm
                title="Hapus notifikasi terpilih?"
                description={`Apakah Anda yakin ingin menghapus ${selectedIds.length} notifikasi yang dipilih?`}
                onConfirm={handleBulkDelete}
                okText="Hapus"
                cancelText="Batal"
                disabled={selectedIds.length === 0}
                okButtonProps={{ danger: true, loading: bulkDeleteMutation.isPending }}
              >
                <Button
                  type="primary"
                  danger
                  size="small"
                  icon={<DeleteOutlined />}
                  loading={bulkDeleteMutation.isPending}
                  disabled={selectedIds.length === 0}
                >
                  Hapus ({selectedIds.length}) Terpilih
                </Button>
              </Popconfirm>
              <Button
                size="small"
                type="text"
                onClick={() => {
                  setIsSelectMode(false)
                  setSelectedIds([])
                }}
              >
                Tutup
              </Button>
            </Space>
          </div>
        </Card>
      )}

      {/* Filter Card */}
      <Card
        size="small"
        style={{
          marginBottom: 16,
          borderRadius: 6,
          border: '1px solid #f0f0f0',
          boxShadow: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <Segmented
            value={filterType}
            onChange={(val) => setFilterType(val as string)}
            options={[
              { label: 'Semua', value: 'all' },
              { label: 'Belum Dibaca', value: 'unread' },
              { label: 'Lisensi', value: 'license' },
              { label: 'Notebook', value: 'notebook' },
              { label: 'Pemeliharaan', value: 'maintenance' },
            ]}
          />
          <Input
            placeholder="Cari isi notifikasi..."
            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            style={{ width: 240 }}
          />
        </div>
      </Card>

      {/* Notifications List (Clean & Flat, No Double Card Silhouettes) */}
      <div style={{ background: '#ffffff', borderRadius: 6, border: '1px solid #f0f0f0', overflow: 'hidden' }}>
        <List
          loading={isLoading}
          dataSource={filteredNotifications}
          locale={{ emptyText: <div style={{ padding: '40px 0', color: '#94a3b8', textAlign: 'center' }}>Tidak ada notifikasi yang sesuai</div> }}
          renderItem={(item: NotificationItem) => {
            const isUnread = !item.read_at
            const route = getNotificationRoute(item)
            const cat = getNotificationCategory(item.data?.type)
            const isSelected = selectedIds.includes(item.id)

            return (
              <div
                key={item.id}
                onClick={() => handleItemClick(item)}
                style={{
                  cursor: isSelectMode || route ? 'pointer' : 'default',
                  padding: '14px 20px',
                  borderBottom: '1px solid #f5f5f5',
                  transition: 'background 0.15s ease',
                  background: isSelected
                    ? '#f0f7ff'
                    : isUnread
                    ? '#fafcff'
                    : '#ffffff',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', width: '100%', gap: 14 }}>
                  {/* Kotak Checklist */}
                  {isAdmin && isSelectMode && (
                    <div onClick={(e) => e.stopPropagation()} style={{ display: 'flex', alignItems: 'center' }}>
                      <Checkbox
                        checked={isSelected}
                        onChange={(e) => handleToggleSelect(item.id, e.target.checked)}
                      />
                    </div>
                  )}

                  {/* Icon Bulat Bersih */}
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 6,
                      background: isUnread ? '#e0f2fe' : '#f1f5f9',
                      color: isUnread ? '#0284c7' : '#64748b',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 16,
                      flexShrink: 0,
                    }}
                  >
                    {item.data?.type?.includes('expiry') || item.data?.type?.includes('contract') ? (
                      <FieldTimeOutlined />
                    ) : (
                      <BellOutlined />
                    )}
                  </div>

                  {/* Konten Notifikasi */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <Tag
                        bordered={false}
                        color={cat.color}
                        style={{ margin: 0, fontSize: 11, fontWeight: 500, padding: '0 6px', borderRadius: 4 }}
                      >
                        {cat.label}
                      </Tag>
                      <Text
                        strong={isUnread}
                        style={{
                          fontSize: 13.5,
                          color: isUnread ? '#0f172a' : '#334155',
                        }}
                      >
                        {item.data?.title || 'Pemberitahuan Aset'}
                      </Text>
                      {isUnread && (
                        <span
                          style={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            background: '#0284c7',
                            display: 'inline-block',
                          }}
                        />
                      )}
                    </div>

                    <Paragraph
                      type="secondary"
                      style={{ margin: '2px 0 0 0', fontSize: 12.5, color: '#64748b' }}
                      ellipsis={{ rows: 2 }}
                    >
                      {item.data?.message || '-'}
                    </Paragraph>
                  </div>

                  {/* Waktu & Aksi */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      marginLeft: 'auto',
                      flexShrink: 0,
                    }}
                  >
                    <Text type="secondary" style={{ fontSize: 12, whiteSpace: 'nowrap', color: '#94a3b8' }}>
                      {dayjs(item.created_at).fromNow()}
                    </Text>

                    {!isSelectMode && route && (
                      <Tooltip title="Buka Detail Aset">
                        <Button
                          type={isUnread ? 'primary' : 'default'}
                          size="small"
                          icon={<ArrowRightOutlined />}
                          onClick={(e) => {
                            e.stopPropagation()
                            handleItemClick(item)
                          }}
                        >
                          Lihat Aset
                        </Button>
                      </Tooltip>
                    )}

                    {!isSelectMode && isUnread && (
                      <Tooltip title="Tandai sudah dibaca">
                        <Button
                          type="text"
                          size="small"
                          icon={<CheckOutlined />}
                          onClick={(e) => {
                            e.stopPropagation()
                            markAsRead.mutate(item.id)
                          }}
                          style={{ color: '#94a3b8' }}
                        />
                      </Tooltip>
                    )}

                    {isAdmin && !isSelectMode && (
                      <Tooltip title="Hapus notifikasi ini">
                        <Popconfirm
                          title="Hapus notifikasi ini?"
                          onConfirm={(e) => {
                            e?.stopPropagation()
                            handleDeleteSingle(item.id)
                          }}
                          onCancel={(e) => e?.stopPropagation()}
                          okText="Hapus"
                          cancelText="Batal"
                          okButtonProps={{ danger: true }}
                        >
                          <Button
                            type="text"
                            danger
                            size="small"
                            icon={<DeleteOutlined />}
                            onClick={(e) => e.stopPropagation()}
                            style={{ opacity: 0.7 }}
                          />
                        </Popconfirm>
                      </Tooltip>
                    )}
                  </div>
                </div>
              </div>
            )
          }}
        />

        {/* Pagination */}
        {total > 0 && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '12px 18px', background: '#fafafa', borderTop: '1px solid #f0f0f0' }}>
            <Pagination
              current={page}
              total={total}
              pageSize={20}
              showSizeChanger={false}
              onChange={(newPage) => {
                setPage(newPage)
                setSearchParams({ page: String(newPage) })
                setSelectedIds([])
              }}
            />
          </div>
        )}
      </div>

      {/* Modal Pembersihan Notifikasi Lama */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ExclamationCircleOutlined style={{ color: '#faad14' }} />
            <span>Pembersihan Notifikasi Lama</span>
          </div>
        }
        open={cleanModalOpen}
        onCancel={() => setCleanModalOpen(false)}
        onOk={handleExecuteClean}
        okText="Mulai Bersihkan Data"
        cancelText="Batal"
        okButtonProps={{ danger: true, loading: cleanMutation.isPending }}
      >
        <div style={{ marginTop: 12 }}>
          <Paragraph type="secondary" style={{ fontSize: 13 }}>
            Fitur ini digunakan untuk menghapus notifikasi lama dari database secara massal guna menjaga performa sistem.
          </Paragraph>

          <div style={{ marginBottom: 14 }}>
            <Text strong style={{ display: 'block', marginBottom: 6, fontSize: 13 }}>
              Pilih Batas Usia Notifikasi:
            </Text>
            <Select
              value={cleanDays}
              onChange={(val) => setCleanDays(val)}
              style={{ width: '100%' }}
            >
              <Option value={30}>Hapus notifikasi lebih dari 30 hari lalu</Option>
              <Option value={60}>Hapus notifikasi lebih dari 60 hari lalu</Option>
              <Option value={90}>Hapus notifikasi lebih dari 90 hari lalu (Standar)</Option>
              <Option value={180}>Hapus notifikasi lebih dari 180 hari (6 Bulan)</Option>
              <Option value={365}>Hapus notifikasi lebih dari 1 Tahun</Option>
            </Select>
          </div>

          <div style={{ marginBottom: 14 }}>
            <Checkbox
              checked={cleanOnlyRead}
              onChange={(e) => setCleanOnlyRead(e.target.checked)}
            >
              <Text style={{ fontSize: 13 }}>Hanya hapus notifikasi yang <strong>sudah dibaca</strong> (Disarankan)</Text>
            </Checkbox>
          </div>

          <div
            style={{
              padding: '10px 14px',
              background: '#fffbe6',
              border: '1px solid #ffe58f',
              borderRadius: 6,
              fontSize: 12.5,
              color: '#d48806',
            }}
          >
            ⚠️ <strong>Perhatian:</strong> Data notifikasi yang terhapus dari proses pembersihan ini tidak dapat dipulihkan kembali.
          </div>
        </div>
      </Modal>
    </div>
  )
}
