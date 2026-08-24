import { useState, useRef, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Button,
  Table,
  Input,
  Select,
  Tag,
  Modal,
  Form,
  Drawer,
  Descriptions,
  message,
  Row,
  Col,
  Typography,
  Card,
  Dropdown,
  Tooltip,
  DatePicker,
  Image,
  Divider,
  Space,
  Spin,
  Avatar,
  Tabs,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
  ReloadOutlined,
  MoreOutlined,
  CameraOutlined,
  UploadOutlined,
  PictureOutlined,
  CloseCircleOutlined,
  FilePdfOutlined,
  UserOutlined,
  SyncOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import api from '@/api/client'
import { BASTModal } from './BASTModal'
import {
  useNotebookAssets,
  useCreateNotebookAsset,
  useUpdateNotebookAsset,
  useDeleteNotebookAsset,
  useSyncNotebookEmployees,
} from '@/api/useNotebookAssets'
import {
  useNotebookItemPhoto,
  useUploadDeviceTypePhoto,
  useUploadItemPhoto,
  useDeleteNotebookPhoto,
} from '@/api/useNotebookPhotos'
import { useVendors } from '@/api/useMasterData'
import { useEmployees } from '@/api/useEmployees'
import type { NotebookAsset } from '@/types'
import LicenseTab from '@/components/AssetTabs/LicenseTab'
import HistoryTab from '@/components/AssetTabs/HistoryTab'
import WhitelistTab from '@/components/AssetTabs/WhitelistTab'
import BulkUpdateDatesModal from './BulkUpdateDatesModal'
import TransferHistoryTab from '../../components/TransferHistoryTab'
import AssetChangeLogTab from '@/components/AssetTabs/AssetChangeLogTab'

const { Title, Text } = Typography
const { Option } = Select

const getEmployeeEmail = (emp: any): string => {
  if (!emp) return ''
  // 1. Direct email field
  if (emp.email && typeof emp.email === 'string' && emp.email.trim().length > 0) {
    return emp.email.trim()
  }

  // 2. Search in accounts list for dahana.id or email/ms365/whitelist accounts
  if (Array.isArray(emp.accounts) && emp.accounts.length > 0) {
    // 2a. Account containing '@dahana.id'
    const dahanaAcc = emp.accounts.find((a: any) => 
      a?.account_name && typeof a.account_name === 'string' && a.account_name.toLowerCase().includes('@dahana.id')
    )
    if (dahanaAcc?.account_name) return dahanaAcc.account_name.trim()

    // 2b. Account containing '@' or marked as email/ms365/whitelist
    const emailAcc = emp.accounts.find((a: any) => 
      a?.account_name && (
        String(a.account_type || '').toLowerCase().includes('email') ||
        String(a.account_type || '').toLowerCase().includes('ms365') ||
        String(a.account_type || '').toLowerCase().includes('whitelist') ||
        String(a.account_name).includes('@')
      )
    )
    if (emailAcc?.account_name) return emailAcc.account_name.trim()
  }

  return ''
}

const statusColor: Record<string, string> = {
  Active: 'green',
  Inactive: 'red',
  'In Stock': 'cyan',
}

const deviceTypeOptions = [
  'Dell Pro Plus 13',
  'Dell Latitude 5310',
  'Dell Latitude 5320',
  'Dell Latitude 5410',
  'Dell Latitude 5420',
  'Dell Latitude 5520',
  'Dell Latitude 7410',
  'Dell Latitude 7420',
  'Lenovo ThinkPad T14',
  'Lenovo ThinkPad T14s',
  'Lenovo ThinkPad T15',
  'Lenovo ThinkPad X1 Carbon',
  'Lenovo ThinkPad X1 Yoga',
  'HP EliteBook 840 G7',
  'HP EliteBook 840 G8',
  'HP EliteBook 850 G8',
  'ASUS ExpertBook B1',
  'Other',
]

/* ── Photo Section sub-component ── */
function PhotoSection({ asset }: { asset: NotebookAsset }) {
  const { data: photoData, isLoading: photoLoading } = useNotebookItemPhoto(asset.id)
  const uploadDeviceType = useUploadDeviceTypePhoto()
  const uploadItem = useUploadItemPhoto()
  const deletePhoto = useDeleteNotebookPhoto()

  const itemFileRef = useRef<HTMLInputElement>(null)
  const typeFileRef = useRef<HTMLInputElement>(null)

  const resolvedPhoto = photoData?.resolved_photo
  const itemPhoto = photoData?.item_photo
  const typePhoto = photoData?.type_photo

  const handleUploadItem = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      await uploadItem.mutateAsync({ notebookId: asset.id, file })
      message.success('Berkas berhasil diupload')
    } catch {
      message.error('Gagal mengupload berkas')
    }
    e.target.value = ''
  }

  const handleUploadDeviceType = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      await uploadDeviceType.mutateAsync({ deviceType: asset.device_type, file })
      message.success(`Berkas untuk semua "${asset.device_type}" berhasil diupload`)
    } catch {
      message.error('Gagal mengupload berkas')
    }
    e.target.value = ''
  }

  const handleDeletePhoto = async (photoId: number, label: string) => {
    Modal.confirm({
      title: 'Hapus Foto',
      content: `Yakin ingin menghapus foto ${label}?`,
      okText: 'Hapus',
      okType: 'danger',
      cancelText: 'Batal',
      onOk: async () => {
        try {
          await deletePhoto.mutateAsync(photoId)
          message.success('Foto berhasil dihapus')
        } catch {
          message.error('Gagal menghapus foto')
        }
      },
    })
  }

  const isUploading = uploadItem.isPending || uploadDeviceType.isPending

  return (
    <div style={{ marginBottom: 24 }}>
      <Divider orientation={"left" as any} style={{ marginTop: 0 }}>
        <Space>
          <CameraOutlined />
          <span>Foto Perangkat</span>
        </Space>
      </Divider>

      {photoLoading ? (
        <div style={{ textAlign: 'center', padding: 32 }}>
          <Spin tip="Memuat foto..." />
        </div>
      ) : (
        <>
          {/* Current photo display */}
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            {resolvedPhoto?.url ? (
              <Image
                src={resolvedPhoto.url}
                alt={asset.device_type}
                style={{
                  maxHeight: 250,
                  maxWidth: '100%',
                  objectFit: 'contain',
                  borderRadius: 12,
                  border: '1px solid #e8ecf1',
                }}
                placeholder={
                  <div style={{
                    width: 300, height: 200,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: '#f5f5f5', borderRadius: 12,
                  }}>
                    <Spin />
                  </div>
                }
              />
            ) : (
              <div style={{
                width: '100%', height: 180,
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                background: '#fafafa', borderRadius: 12,
                border: '2px dashed #d9d9d9',
                color: '#bfbfbf',
              }}>
                <PictureOutlined style={{ fontSize: 40, marginBottom: 8 }} />
                <Text type="secondary">Belum ada foto</Text>
              </div>
            )}
          </div>

          {/* Photo source indicator */}
          {resolvedPhoto && (
            <div style={{ textAlign: 'center', marginBottom: 12 }}>
              <Tag color={itemPhoto ? 'blue' : 'green'}>
                {itemPhoto ? 'Foto Khusus Item Ini' : `Foto Default "${asset.device_type}"`}
              </Tag>
            </div>
          )}

          {/* Existing photos detail */}
          {(itemPhoto || typePhoto) && (
            <div style={{
              background: '#f9fafb', borderRadius: 8,
              padding: '12px 16px', marginBottom: 16,
              border: '1px solid #e8ecf1',
            }}>
              {itemPhoto && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: typePhoto ? 8 : 0 }}>
                  <div>
                    <Text strong style={{ fontSize: 12 }}>Foto Item:</Text>{' '}
                    <Text type="secondary" style={{ fontSize: 12 }}>{itemPhoto.file_name}</Text>
                  </div>
                  <Button
                    type="text" danger size="small"
                    icon={<CloseCircleOutlined />}
                    onClick={() => handleDeletePhoto(itemPhoto.id, 'item ini')}
                    loading={deletePhoto.isPending}
                  >
                    Hapus
                  </Button>
                </div>
              )}
              {typePhoto && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <Text strong style={{ fontSize: 12 }}>Foto Tipe "{asset.device_type}":</Text>{' '}
                    <Text type="secondary" style={{ fontSize: 12 }}>{typePhoto.file_name}</Text>
                  </div>
                  <Button
                    type="text" danger size="small"
                    icon={<CloseCircleOutlined />}
                    onClick={() => handleDeletePhoto(typePhoto.id, `semua "${asset.device_type}"`)}
                    loading={deletePhoto.isPending}
                  >
                    Hapus
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Upload buttons */}
          <Row gutter={12}>
            <Col span={12}>
              <input
                ref={itemFileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,.xls,.xlsx"
                style={{ display: 'none' }}
                onChange={handleUploadItem}
              />
              <Button
                icon={<UploadOutlined />}
                block
                onClick={() => itemFileRef.current?.click()}
                loading={uploadItem.isPending}
                disabled={isUploading}
              >
                Upload Foto/Berkas
              </Button>
            </Col>
            <Col span={12}>
              <input
                ref={typeFileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,.xls,.xlsx"
                style={{ display: 'none' }}
                onChange={handleUploadDeviceType}
              />
              <Tooltip title={`Foto ini akan berlaku untuk semua notebook "${asset.device_type}"`}>
                <Button
                  icon={<CameraOutlined />}
                  block
                  type="dashed"
                  onClick={() => typeFileRef.current?.click()}
                  loading={uploadDeviceType.isPending}
                  disabled={isUploading}
                >
                  Upload untuk Semua "{asset.device_type}"
                </Button>
              </Tooltip>
            </Col>
          </Row>

          <div style={{ marginTop: 8 }}>
            <Text type="secondary" style={{ fontSize: 11 }}>
              Format: JPG, PNG, WEBP. Maksimal 5MB. Foto item akan meng-override foto tipe perangkat.
            </Text>
          </div>
        </>
      )}
    </div>
  )
}

export default function NotebookAssetPage() {
  const [search, setSearch] = useState('')
  const [userFilter, setUserFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | undefined>()
  const [vendorFilter, setVendorFilter] = useState<number | undefined>()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [modalOpen, setModalOpen] = useState(false)
  const [bulkModalOpen, setBulkModalOpen] = useState(false)
  const [editingAsset, setEditingAsset] = useState<NotebookAsset | null>(null)
  const [form] = Form.useForm()

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedAsset, setSelectedAsset] = useState<NotebookAsset | null>(null)

  const [bastModalOpen, setBastModalOpen] = useState(false)
  const [selectedBastNotebook, setSelectedBastNotebook] = useState<NotebookAsset | null>(null)

  const openBastModal = (notebook: NotebookAsset) => {
    setSelectedBastNotebook(notebook)
    setBastModalOpen(true)
  }

  const { data: vendorsData } = useVendors()
  const vendors = Array.isArray(vendorsData) ? vendorsData : vendorsData?.data ?? []

  const { data: employees = [] } = useEmployees()

  const { data: assetsData, isLoading } = useNotebookAssets({
    page,
    per_page: pageSize,
    search,
    status: statusFilter,
    vendor_id: vendorFilter,
    user_name: userFilter,
  })

  const createMutation = useCreateNotebookAsset()
  const updateMutation = useUpdateNotebookAsset()
  const deleteMutation = useDeleteNotebookAsset()
  const syncMutation = useSyncNotebookEmployees()

  const handleSyncEmployees = async () => {
    try {
      const res: any = await syncMutation.mutateAsync()
      message.success(res?.message || 'Data email pemegang berhasil disinkronkan!')
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Gagal menyinkronkan data pemegang')
    }
  }

  const [searchParams] = useSearchParams()
  const targetId = searchParams.get('id')

  useEffect(() => {
    if (targetId) {
      api.get(`/notebook-assets/${targetId}`).then((res) => {
        if (res.data) {
          setSelectedAsset(res.data)
          setDrawerOpen(true)
        }
      }).catch((err) => {
        console.error('Failed to load notebook by id from URL', err)
      })
    }
  }, [targetId])

  const assets = assetsData?.data ?? []
  const total = assetsData?.total ?? 0

  const resetFilters = () => {
    setSearch('')
    setUserFilter('')
    setStatusFilter(undefined)
    setVendorFilter(undefined)
    setPage(1)
  }

  const openCreateModal = () => {
    setEditingAsset(null)
    form.resetFields()
    form.setFieldsValue({ status: 'In Stock' })
    setModalOpen(true)
  }

  const openEditModal = (asset: NotebookAsset) => {
    setEditingAsset(asset)
    const matchedEmp = employees?.find((emp: any) => emp.name === asset.user_name)
    const autoEmail = asset.license_email || getEmployeeEmail(matchedEmp)
    form.setFieldsValue({
      asset_no: asset.asset_no,
      device_type: asset.device_type,
      vendor_id: asset.vendor_id,
      ms_office_type: asset.ms_office_type,
      license_email: autoEmail,
      brand: asset.brand,
      processor: asset.processor,
      ram: asset.ram,
      storage: asset.storage,
      serial_number: asset.serial_number,
      mac_address: asset.mac_address,
      activation_date: asset.activation_date ? dayjs(asset.activation_date) : null,
      contract_end_date: asset.contract_end_date ? dayjs(asset.contract_end_date) : null,
      user_name: asset.user_name,
      status: asset.status,
    })
    setModalOpen(true)
  }

  const openDetail = (asset: NotebookAsset) => {
    setSelectedAsset(asset)
    setDrawerOpen(true)
    api.get(`/notebook-assets/${asset.id}`).then((res) => {
      if (res.data) {
        setSelectedAsset(res.data)
      }
    }).catch(console.error)
  }

  const handleFormSubmit = async () => {
    try {
      const values = await form.validateFields()
      const payload: Record<string, unknown> = {
        ...values,
        activation_date: values.activation_date?.format('YYYY-MM-DD') ?? null,
        contract_end_date: values.contract_end_date?.format('YYYY-MM-DD') ?? null,
      }
      if (editingAsset) {
        await updateMutation.mutateAsync({ id: editingAsset.id, ...payload } as { id: number } & Partial<NotebookAsset>)
        message.success('Aset notebook berhasil diperbarui')
      } else {
        await createMutation.mutateAsync(payload as Partial<NotebookAsset>)
        message.success('Aset notebook berhasil ditambahkan')
      }
      setModalOpen(false)
      form.resetFields()
    } catch (err: any) {
      if (err && typeof err === 'object' && 'errorFields' in err) return
      const errMsg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        (err?.response?.data?.errors ? Object.values(err.response.data.errors).flat()[0] : null) ||
        'Terjadi kesalahan saat menyimpan data'
      message.error(errMsg as string)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id)
      message.success('Aset notebook berhasil dihapus')
    } catch {
      message.error('Gagal menghapus aset notebook')
    }
  }

  const columns: ColumnsType<NotebookAsset> = [
    {
      title: 'No',
      width: 60,
      align: 'center',
      render: (_, __, index) => (page - 1) * pageSize + index + 1,
    },
    {
      title: 'Foto',
      width: 60,
      align: 'center',
      render: (_, record) =>
        record.photo_url ? (
          <Avatar
            src={record.photo_url}
            shape="square"
            size={40}
            style={{ borderRadius: 6, cursor: 'pointer' }}
            onClick={() => openDetail(record)}
          />
        ) : (
          <Avatar
            icon={<PictureOutlined />}
            shape="square"
            size={40}
            style={{ borderRadius: 6, background: '#f0f0f0', color: '#bfbfbf', cursor: 'pointer' }}
            onClick={() => openDetail(record)}
          />
        ),
    },
    {
      title: 'Tipe Perangkat',
      dataIndex: 'device_type',
      sorter: (a, b) => a.device_type.localeCompare(b.device_type),
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: 'Nomor Aset',
      dataIndex: 'asset_no',
      sorter: (a, b) => {
        const aVal = a.asset_no || ''
        const bVal = b.asset_no || ''
        if (!aVal && !bVal) return a.id - b.id
        if (!aVal) return 1
        if (!bVal) return -1
        return aVal.localeCompare(bVal, undefined, { numeric: true, sensitivity: 'base' })
      },
      render: (text) => text || '-',
    },
    {
      title: 'Serial Number',
      dataIndex: 'serial_number',
      sorter: (a, b) => (a.serial_number || '').localeCompare(b.serial_number || ''),
      render: (text) => text || '-',
    },
    {
      title: 'Spesifikasi',
      key: 'specs',
      render: (_, record) => {
        const parts = [
          record.brand,
          record.processor,
          record.ram,
          record.storage,
        ].filter(Boolean)
        return parts.length > 0 ? parts.join(' | ') : '-'
      },
    },
    {
      title: 'Pemegang & Email',
      dataIndex: 'user_name',
      sorter: (a, b) => (a.user_name || '').localeCompare(b.user_name || ''),
      render: (text, record) => {
        if (!text || text.toLowerCase() === 'gudang sti') {
          return <Tag color="default">Gudang STI</Tag>
        }
        const matchedEmp = employees?.find((emp: any) => emp.name?.toLowerCase() === text?.toLowerCase())
        const email = record.license_email || getEmployeeEmail(matchedEmp)

        return (
          <div>
            <div style={{ fontWeight: 600, color: '#1e293b' }}>
              <UserOutlined style={{ marginRight: 4, color: '#1677ff' }} />
              {text}
            </div>
            {email && (
              <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>
                {email}
              </div>
            )}
            {matchedEmp?.departement && (
              <Tag color="blue" style={{ fontSize: 10, marginTop: 2, padding: '0 4px', lineHeight: '16px' }}>
                {matchedEmp.departement}
              </Tag>
            )}
          </div>
        )
      },
    },
    {
      title: 'Vendor',
      dataIndex: ['vendor', 'name'],
      render: (name) => name || '-',
    },
    {
      title: 'Tgl Aktivasi',
      dataIndex: 'activation_date',
      width: 125,
      sorter: (a, b) => {
        if (!a.activation_date) return 1
        if (!b.activation_date) return -1
        return dayjs(a.activation_date).unix() - dayjs(b.activation_date).unix()
      },
      render: (d) => (d ? dayjs(d).format('DD MMM YYYY') : '-'),
    },
    {
      title: 'Tgl Akhir Kontrak',
      dataIndex: 'contract_end_date',
      width: 145,
      sorter: (a, b) => {
        if (!a.contract_end_date) return 1
        if (!b.contract_end_date) return -1
        return dayjs(a.contract_end_date).unix() - dayjs(b.contract_end_date).unix()
      },
      render: (d) => {
        if (!d) return '-'
        const date = dayjs(d)
        const isExpired = date.isBefore(dayjs(), 'day')
        const isExpiringSoon = !isExpired && date.diff(dayjs(), 'day') <= 90

        return (
          <div>
            <span style={{ fontWeight: isExpired || isExpiringSoon ? 600 : 400 }}>
              {date.format('DD MMM YYYY')}
            </span>
            {isExpired && (
              <div>
                <Tag color="red" style={{ fontSize: 10, marginTop: 2 }}>Expired</Tag>
              </div>
            )}
            {isExpiringSoon && (
              <div>
                <Tag color="orange" style={{ fontSize: 10, marginTop: 2 }}>Segera Berakhir</Tag>
              </div>
            )}
          </div>
        )
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      align: 'center',
      render: (status: string) => <Tag color={statusColor[status]}>{status}</Tag>,
    },
    {
      title: 'Aksi',
      width: 80,
      align: 'center',
      render: (_, record) => (
        <Dropdown
          menu={{
            items: [
              {
                key: 'view',
                icon: <EyeOutlined />,
                label: 'Detail',
                onClick: () => openDetail(record),
              },
              {
                key: 'edit',
                icon: <EditOutlined />,
                label: 'Edit',
                onClick: () => openEditModal(record),
              },
              { type: 'divider' },
              {
                key: 'bast',
                icon: <FilePdfOutlined />,
                label: 'Download BAST',
                onClick: () => openBastModal(record),
              },
              { type: 'divider' },
              {
                key: 'delete',
                icon: <DeleteOutlined style={{ color: 'red' }} />,
                label: <span style={{ color: 'red' }}>Hapus</span>,
                onClick: () => {
                  Modal.confirm({
                    title: 'Konfirmasi Hapus',
                    content: `Hapus aset notebook "${record.device_type}" (Nomor Aset: ${record.asset_no || '-'})?`,
                    okText: 'Hapus',
                    okType: 'danger',
                    cancelText: 'Batal',
                    onOk: () => handleDelete(record.id),
                  })
                },
              },
            ],
          }}
          trigger={['click']}
        >
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ]

  const matchedDrawerEmp = selectedAsset?.user_name
    ? employees?.find((emp: any) => emp.name?.toLowerCase() === selectedAsset.user_name?.toLowerCase())
    : null
  const displayDrawerEmail = selectedAsset?.license_email || getEmployeeEmail(matchedDrawerEmp)

  const detailDescriptions = selectedAsset
    ? [
        { label: 'Tipe Perangkat', children: selectedAsset.device_type },
        { label: 'Merek / Brand', children: selectedAsset.brand || '-' },
        { label: 'Processor', children: selectedAsset.processor || '-' },
        { label: 'RAM', children: selectedAsset.ram || '-' },
        { label: 'Penyimpanan (Storage)', children: selectedAsset.storage || '-' },
        { label: 'Nomor Aset', children: selectedAsset.asset_no || '-' },
        { label: 'Serial Number', children: selectedAsset.serial_number || '-' },
        { label: 'MS Office Type', children: selectedAsset.ms_office_type || '-' },
        { label: 'User Name', children: selectedAsset.user_name || '-' },
        { label: 'License Email', children: displayDrawerEmail || '-' },
        { label: 'Departemen Pemegang', children: matchedDrawerEmp?.departement || '-' },
        { label: 'MAC Address', children: selectedAsset.mac_address || '-' },
        { label: 'Vendor', children: selectedAsset.vendor?.name || '-' },
        {
          label: 'Tgl Aktivasi',
          children: selectedAsset.activation_date
            ? dayjs(selectedAsset.activation_date).format('DD MMM YYYY')
            : '-',
        },
        {
          label: 'Tgl Akhir Kontrak',
          children: selectedAsset.contract_end_date
            ? dayjs(selectedAsset.contract_end_date).format('DD MMM YYYY')
            : '-',
        },
        {
          label: 'Status',
          children: (
            <Tag color={statusColor[selectedAsset.status]}>
              {selectedAsset.status}
            </Tag>
          ),
        },
        {
          label: 'Dibuat',
          children: dayjs(selectedAsset.created_at).format('DD MMM YYYY HH:mm'),
        },
        {
          label: 'Diupdate',
          children: dayjs(selectedAsset.updated_at).format('DD MMM YYYY HH:mm'),
        },
      ]
    : []

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>
          Manajemen Aset Notebook
        </Title>
        <Space>
          <Button
            icon={<SyncOutlined spin={syncMutation.isPending} />}
            loading={syncMutation.isPending}
            onClick={handleSyncEmployees}
            title="Sinkronkan pemegang aset lama dengan email dari Master Data Karyawan"
          >
            Sinkronkan Email Pemegang
          </Button>
          <Button onClick={() => setBulkModalOpen(true)}>
            Update Tanggal Serentak
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
            Tambah Aset
          </Button>
        </Space>
      </div>

      <Card size="small" style={{ marginBottom: 16, borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <Row gutter={[12, 12]}>
          <Col xs={24} sm={12} md={6}>
            <Input
              placeholder="Cari nomor aset, serial number..."
              prefix={<SearchOutlined />}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Input
              placeholder="Cari nama user / pengguna..."
              prefix={<UserOutlined />}
              value={userFilter}
              onChange={(e) => {
                setUserFilter(e.target.value)
                setPage(1)
              }}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={5}>
            <Select
              placeholder="Filter Status"
              value={statusFilter}
              onChange={(v) => {
                setStatusFilter(v)
                setPage(1)
              }}
              allowClear
              style={{ width: '100%' }}
            >
              <Option value="Active">Active</Option>
              <Option value="Inactive">Inactive</Option>
              <Option value="In Stock">In Stock</Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={5}>
            <Select
              placeholder="Filter Vendor"
              value={vendorFilter}
              onChange={(v) => {
                setVendorFilter(v)
                setPage(1)
              }}
              allowClear
              showSearch
              optionFilterProp="label"
              style={{ width: '100%' }}
              options={vendors.map((v: { id: number; name: string }) => ({
                value: v.id,
                label: v.name,
              }))}
            />
          </Col>
          <Col xs={24} sm={12} md={2}>
            <Tooltip title="Reset Filter">
              <Button icon={<ReloadOutlined />} onClick={resetFilters} block />
            </Tooltip>
          </Col>
        </Row>
      </Card>

      <Card
        styles={{ body: { padding: 0 } }}
        style={{ borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)', overflow: 'hidden' }}
      >
        <Table
          columns={columns}
          dataSource={assets}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: page,
            pageSize,
            total,
            showSizeChanger: true,
            showTotal: (t) => `Total ${t} aset notebook`,
            onChange: (p, ps) => {
              setPage(p)
              setPageSize(ps)
            },
          }}
          scroll={{ x: 1200 }}
        />
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        title={editingAsset ? 'Edit Aset Notebook' : 'Tambah Aset Notebook'}
        open={modalOpen}
        onOk={handleFormSubmit}
        onCancel={() => {
          setModalOpen(false)
          form.resetFields()
        }}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        width={800}
        okText={editingAsset ? 'Simpan' : 'Tambah'}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ status: 'In Stock' }}
        >
          {editingAsset && (
            <Row gutter={16}>
              <Col span={24}>
                <Form.Item name="asset_no" label="Nomor Aset">
                  <Input disabled />
                </Form.Item>
              </Col>
            </Row>
          )}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="device_type"
                label="Tipe Perangkat"
                rules={[{ required: true, message: 'Tipe perangkat wajib dipilih' }]}
              >
                <Select
                  placeholder="Pilih tipe perangkat"
                  showSearch
                  optionFilterProp="label"
                  options={deviceTypeOptions.map((t) => ({
                    value: t,
                    label: t,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="brand" label="Merek / Brand">
                <Input placeholder="Contoh: Dell, Lenovo, HP" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="vendor_id"
                label="Vendor"
                rules={[{ required: true, message: 'Vendor wajib dipilih' }]}
              >
                <Select
                  placeholder="Pilih vendor"
                  showSearch
                  optionFilterProp="label"
                  options={vendors.map((v: { id: number; name: string }) => ({
                    value: v.id,
                    label: v.name,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="ms_office_type" label="MS Office Type">
                <Input placeholder="Masukkan tipe MS Office" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="processor" label="Processor">
                <Input placeholder="Contoh: Intel Core i5 / Ultra 5" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="ram" label="RAM">
                <Input placeholder="Contoh: 16GB DDR5" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="storage" label="Penyimpanan (Storage)">
                <Input placeholder="Contoh: 512GB NVMe SSD" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="serial_number" label="Serial Number">
                <Input placeholder="Masukkan serial number" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="mac_address" label="MAC Address">
                <Input placeholder="Masukkan MAC address" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="activation_date" label="Tanggal Aktivasi">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="contract_end_date" label="Tanggal Akhir Kontrak">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item 
                name="user_name" 
                label="User Name / Pemegang Aset"
                tooltip="Memilih karyawan akan otomatis mengisi email lisensi dan menyesuaikan status aset."
              >
                <Select
                  placeholder="Pilih Karyawan (Default: Gudang STI)"
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  onChange={(val) => {
                    if (!val || String(val).toLowerCase() === 'gudang sti') {
                      form.setFieldsValue({
                        status: 'In Stock',
                        license_email: '',
                      })
                      return
                    }
                    const selectedEmp = employees?.find((emp: any) => emp.name === val)
                    const autoEmail = getEmployeeEmail(selectedEmp)
                    form.setFieldsValue({
                      status: 'Active',
                      license_email: autoEmail,
                    })
                  }}
                  options={employees?.map((emp: any) => {
                    const empEmail = getEmployeeEmail(emp)
                    return {
                      label: `${emp.name} ${emp.departement ? `(${emp.departement})` : ''} ${empEmail ? `[${empEmail}]` : ''}`,
                      value: emp.name,
                    }
                  })}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="license_email" label="License Email">
                <Input placeholder="Masukkan email lisensi (otomatis dari karyawan)" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="status" label="Status">
                <Select>
                  <Option value="Active">Active</Option>
                  <Option value="Inactive">Inactive</Option>
                  <Option value="In Stock">In Stock</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Detail Drawer */}
      <Drawer
        title={selectedAsset ? `${selectedAsset.device_type} - ${selectedAsset.asset_no || 'Detail'}` : 'Detail Aset Notebook'}
        width={720}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        destroyOnClose
        extra={
          selectedAsset && (
            <Button
              type="primary"
              icon={<FilePdfOutlined />}
              onClick={() => selectedAsset && openBastModal(selectedAsset)}
            >
              Download BAST
            </Button>
          )
        }
      >
        {selectedAsset && (
          <Tabs defaultActiveKey="1">
            <Tabs.TabPane tab="Informasi" key="1">
              <PhotoSection asset={selectedAsset} />
              <Descriptions bordered column={2} size="small">
                {detailDescriptions.map((item, idx) => (
                  <Descriptions.Item key={idx} label={item.label} span={item.label === 'Tipe Perangkat' || item.label === 'Status' ? 2 : 1}>
                    {item.children}
                  </Descriptions.Item>
                ))}
              </Descriptions>
            </Tabs.TabPane>
            <Tabs.TabPane tab="Lisensi" key="2">
              <LicenseTab assetType="notebook-assets" assetId={selectedAsset.id} />
            </Tabs.TabPane>
            <Tabs.TabPane tab="Whitelist Akun" key="3">
              <WhitelistTab assetType="notebook-assets" assetId={selectedAsset.id} />
            </Tabs.TabPane>
            <Tabs.TabPane tab="Riwayat Pengguna" key="4">
              <TransferHistoryTab 
                assetId={selectedAsset.id} 
                assetType="notebook-assets"
                histories={selectedAsset.user_histories || (selectedAsset as any).userHistories || []}
                currentOwner={selectedAsset.user_name}
                onTransferSuccess={(updatedAsset) => {
                  setSelectedAsset(updatedAsset)
                }}
              />
            </Tabs.TabPane>
            <Tabs.TabPane tab="Log Pemeliharaan" key="5">
              <HistoryTab assetType="notebook" assetId={selectedAsset.id} />
            </Tabs.TabPane>
            <Tabs.TabPane tab="Riwayat Perubahan Data" key="6">
              <AssetChangeLogTab subjectType="App\Models\NotebookAsset" subjectId={selectedAsset.id} />
            </Tabs.TabPane>
          </Tabs>
        )}
      </Drawer>

      <BulkUpdateDatesModal open={bulkModalOpen} onClose={() => setBulkModalOpen(false)} />
      {/* BAST Customization Modal */}
      <BASTModal
        open={bastModalOpen}
        onClose={() => setBastModalOpen(false)}
        notebook={selectedBastNotebook}
      />
    </div>
  )
}
