import { useState, useRef, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import client from '@/api/client'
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
  Tabs,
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
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import {
  usePhysicalItemPhoto,
  useUploadPhysicalItemPhoto,
  useDeletePhysicalPhoto,
} from '@/api/usePhysicalPhotos'
import {
  usePhysicalAssets,
  useCreatePhysicalAsset,
  useUpdatePhysicalAsset,
  useDeletePhysicalAsset,
  useCreateMaintenanceSchedule,
  useCreateMaintenanceLog,
} from '@/api/usePhysicalAssets'
import { useBrands, useLocations, useSubClassifications } from '@/api/useMasterData'
import type { PhysicalAsset } from '@/types'
import LicenseTab from '@/components/AssetTabs/LicenseTab'
import MaintenanceTab from '@/components/AssetTabs/MaintenanceTab'
import VirtualMachineTab from '@/components/AssetTabs/VirtualMachineTab'
import WhitelistTab from '@/components/AssetTabs/WhitelistTab'
import AssetChangeLogTab from '@/components/AssetTabs/AssetChangeLogTab'

const { Title, Text } = Typography
const { Option } = Select

/* ── Photo Section sub-component ── */
function PhotoSection({ asset }: { asset: PhysicalAsset }) {
  const { data: photoData, isLoading: photoLoading } = usePhysicalItemPhoto(asset.id)
  const uploadItem = useUploadPhysicalItemPhoto()
  const deletePhoto = useDeletePhysicalPhoto()

  const itemFileRef = useRef<HTMLInputElement>(null)

  const resolvedPhoto = photoData?.resolved_photo
  const itemPhoto = photoData?.item_photo

  const handleUploadItem = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      await uploadItem.mutateAsync({ assetId: asset.id, file })
      message.success('Berkas berhasil diupload')
    } catch {
      message.error('Gagal mengupload berkas')
    }
    e.target.value = ''
  }

  const handleDeletePhoto = async (photoId: number) => {
    Modal.confirm({
      title: 'Hapus Foto',
      content: `Yakin ingin menghapus foto item ini?`,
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

  const isUploading = uploadItem.isPending

  return (
    <div style={{ marginBottom: 24 }}>
      <Divider orientation={"left" as any} style={{ marginTop: 0 }}>
        <Space>
          <CameraOutlined />
          <span>Foto Fisik Aset</span>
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
                alt={asset.asset_name}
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

          {/* Existing photos detail */}
          {itemPhoto && (
            <div style={{
              background: '#f9fafb', borderRadius: 8,
              padding: '12px 16px', marginBottom: 16,
              border: '1px solid #e8ecf1',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <div>
                <Text strong style={{ fontSize: 12 }}>File:</Text>{' '}
                <Text type="secondary" style={{ fontSize: 12 }}>{itemPhoto.file_name}</Text>
              </div>
              <Button
                type="text" danger size="small"
                icon={<CloseCircleOutlined />}
                onClick={() => handleDeletePhoto(itemPhoto.id)}
                loading={deletePhoto.isPending}
              >
                Hapus
              </Button>
            </div>
          )}

          {/* Upload buttons */}
          <div>
            <input
              ref={itemFileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,.xls,.xlsx"
              style={{ display: 'none' }}
              onChange={handleUploadItem}
            />
            <Button
              onClick={() => itemFileRef.current?.click()}
              icon={<UploadOutlined />}
              block
              loading={uploadItem.isPending}
              disabled={isUploading}
            >
              Upload Foto / File
            </Button>
          </div>

          <div style={{ marginTop: 8, textAlign: 'center' }}>
            <Text type="secondary" style={{ fontSize: 11 }}>
              Format: JPG, PNG, WEBP. Maksimal 5MB.
            </Text>
          </div>
        </>
      )}
    </div>
  )
}

const statusColor: Record<string, string> = {
  Active: 'blue',
  Maintenance: 'gold',
  Disposed: 'default',
  Decommissioned: 'red',
}

export default function PhysicalAssetPage() {
  // Filters
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | undefined>()
  const [locationFilter, setLocationFilter] = useState<number | undefined>()
  const [subClassFilter, setSubClassFilter] = useState<number | undefined>()
  const [brandFilter, setBrandFilter] = useState<number | undefined>()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [editingAsset, setEditingAsset] = useState<PhysicalAsset | null>(null)
  const [form] = Form.useForm()

  // Detail drawer state
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedAsset, setSelectedAsset] = useState<PhysicalAsset | null>(null)
  const [detailTab, setDetailTab] = useState('data')

  const [searchParams] = useSearchParams()
  const targetId = searchParams.get('id')

  useEffect(() => {
    if (targetId) {
      client.get(`/physical-assets/${targetId}`).then((res) => {
        if (res.data) {
          setSelectedAsset(res.data)
          setDrawerOpen(true)
        }
      }).catch((err) => {
        console.error('Failed to load physical asset by id from URL', err)
      })
    }
  }, [targetId])

  // Maintenance modal
  const [schedModalOpen, setSchedModalOpen] = useState(false)
  const [logModalOpen, setLogModalOpen] = useState(false)
  const [schedForm] = Form.useForm()
  const [logForm] = Form.useForm()

  // Modals for asset, maintenance

  // Master data
  const { data: brandsData } = useBrands()
  const { data: locationsData } = useLocations()
  const { data: subClassData } = useSubClassifications('Physical')

  const brands = Array.isArray(brandsData) ? brandsData : brandsData?.data ?? []
  const locations = Array.isArray(locationsData) ? locationsData : locationsData?.data ?? []
  const subClassifications = Array.isArray(subClassData) ? subClassData : subClassData?.data ?? []

  // Queries
  const { data: assetsData, isLoading } = usePhysicalAssets({
    page,
    per_page: pageSize,
    search,
    status: statusFilter,
    location_id: locationFilter,
    sub_classification_id: subClassFilter,
    brand_id: brandFilter,
  })

  const createMutation = useCreatePhysicalAsset()
  const updateMutation = useUpdatePhysicalAsset()
  const deleteMutation = useDeletePhysicalAsset()

  const assets = assetsData?.data ?? []
  const total = assetsData?.total ?? 0

  // Detail data
  const createSchedMutation = useCreateMaintenanceSchedule()
  const createLogMutation = useCreateMaintenanceLog()


  const subClassId = Form.useWatch('sub_classification_id', form)

  const selectedSubClass = subClassifications.find((s: any) => s.id === subClassId)
  const isSwitchOrFirewall = selectedSubClass?.name?.toLowerCase().match(/switch|firewall/i)
  const isServer = selectedSubClass?.name?.toLowerCase().includes('server')

  const resetFilters = () => {
    setSearch('')
    setStatusFilter(undefined)
    setLocationFilter(undefined)
    setSubClassFilter(undefined)
    setBrandFilter(undefined)
    setPage(1)
  }

  const openCreateModal = () => {
    setEditingAsset(null)
    form.resetFields()
    form.setFieldsValue({ status: 'Active' })
    setModalOpen(true)
  }

  const openEditModal = (asset: PhysicalAsset) => {
    setEditingAsset(asset)
    form.setFieldsValue({
      asset_name: asset.asset_name,
      sub_classification_id: asset.sub_classification_id,
      operating_system: asset.operating_system,
      os_version: asset.os_version,
      activation_key: asset.activation_key,
      brand_id: asset.brand_id,
      model: asset.model,
      serial_number: asset.serial_number,
      owner: asset.owner,
      location_id: asset.location_id,
      status: asset.status,
      po_number: asset.po_number,
      management_ip: asset.management_ip,
      ip_public: asset.ip_public,
      app_web_type: asset.app_web_type,
      app_db_type: asset.app_db_type,
      admin_user: asset.admin_user,
    })
    setModalOpen(true)
  }

  const openDetail = (asset: PhysicalAsset) => {
    setSelectedAsset(asset)
    setDetailTab('data')
    setDrawerOpen(true)
  }

  const handleFormSubmit = async () => {
    try {
      const values = await form.validateFields()
      const payload = {
        confidentiality: 1,
        integrity: 1,
        availability: 1,
        ...values
      }
      if (editingAsset) {
        await updateMutation.mutateAsync({ id: editingAsset.id, ...payload })
        message.success('Aset berhasil diperbarui')
      } else {
        await createMutation.mutateAsync(payload)
        message.success('Aset berhasil ditambahkan')
      }
      setModalOpen(false)
      form.resetFields()
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'errorFields' in err) return
      message.error('Terjadi kesalahan saat menyimpan data')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id)
      message.success('Aset berhasil dihapus')
    } catch {
      message.error('Gagal menghapus aset')
    }
  }

  const handleAddSchedule = async () => {
    if (!selectedAsset) return
    try {
      const values = await schedForm.validateFields()
      await createSchedMutation.mutateAsync({
        assetId: selectedAsset.id,
        ...values,
      })
      message.success('Jadwal pemeliharaan berhasil ditambahkan')
      setSchedModalOpen(false)
      schedForm.resetFields()
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'errorFields' in err) return
      message.error('Gagal menambahkan jadwal')
    }
  }

  const handleAddLog = async () => {
    if (!selectedAsset) return
    try {
      const values = await logForm.validateFields()
      await createLogMutation.mutateAsync({
        assetId: selectedAsset.id,
        ...values,
      })
      message.success('Log pemeliharaan berhasil ditambahkan')
      setLogModalOpen(false)
      logForm.resetFields()
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'errorFields' in err) return
      message.error('Gagal menambahkan log')
    }
  }

  const columns: ColumnsType<PhysicalAsset> = [
    {
      title: 'No',
      width: 60,
      align: 'center',
      render: (_, __, index) => (page - 1) * pageSize + index + 1,
    },
    {
      title: 'Nama Aset',
      dataIndex: 'asset_name',
      sorter: (a, b) => a.asset_name.localeCompare(b.asset_name),
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: 'Sub-Klasifikasi',
      dataIndex: ['sub_classification', 'name'],
      render: (name) => name ? <Tag>{name}</Tag> : '-',
    },
    {
      title: 'Brand / Model',
      render: (_, record) => {
        const brand = record.brand?.name ?? '-'
        const model = record.model ?? '-'
        return `${brand} / ${model}`
      },
    },
    {
      title: 'Serial Number',
      dataIndex: 'serial_number',
      render: (text) => text || '-',
    },
    {
      title: 'Asset No',
      dataIndex: 'asset_no',
      render: (text) => text || '-',
    },
    {
      title: 'Lokasi',
      dataIndex: ['location', 'name'],
      render: (name) => name || '-',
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
                key: 'delete',
                icon: <DeleteOutlined style={{ color: 'red' }} />,
                label: <span style={{ color: 'red' }}>Hapus</span>,
                onClick: () => {
                  Modal.confirm({
                    title: 'Konfirmasi Hapus',
                    content: `Hapus aset "${record.asset_name}"?`,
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

  const detailDescriptions = selectedAsset
    ? [
        { label: 'Nama Aset', children: selectedAsset.asset_name },
        { label: 'Asset No', children: selectedAsset.asset_no || '-' },
        {
          label: 'Sub-Klasifikasi',
          children: selectedAsset.sub_classification?.name || '-',
        },
        { label: 'Sistem Operasi', children: selectedAsset.operating_system || '-' },
        { label: 'Versi OS', children: selectedAsset.os_version || '-' },
        { label: 'Activation Key', children: selectedAsset.activation_key || '-' },
        {
          label: 'Brand',
          children: selectedAsset.brand?.name || '-',
        },
        { label: 'Model', children: selectedAsset.model || '-' },
        { label: 'Serial Number', children: selectedAsset.serial_number || '-' },
        { label: 'Pemilik', children: selectedAsset.owner },
        {
          label: 'Lokasi',
          children: selectedAsset.location?.name || '-',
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
          Manajemen Aset Physical
        </Title>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
            Tambah Aset
          </Button>
        </Space>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[12, 12]}>
          <Col xs={24} sm={12} md={6}>
            <Input
              placeholder="Cari nama aset..."
              prefix={<SearchOutlined />}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="Status"
              value={statusFilter}
              onChange={(v) => {
                setStatusFilter(v)
                setPage(1)
              }}
              allowClear
              style={{ width: '100%' }}
            >
              <Option value="Active">Active</Option>
              <Option value="Maintenance">Maintenance</Option>
              <Option value="Disposed">Disposed</Option>
              <Option value="Decommissioned">Decommissioned</Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="Lokasi"
              value={locationFilter}
              onChange={(v) => {
                setLocationFilter(v)
                setPage(1)
              }}
              allowClear
              showSearch
              optionFilterProp="label"
              style={{ width: '100%' }}
              options={locations.map((l: { id: number; name: string }) => ({
                value: l.id,
                label: l.name,
              }))}
            />
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="Sub-Klasifikasi"
              value={subClassFilter}
              onChange={(v) => {
                setSubClassFilter(v)
                setPage(1)
              }}
              allowClear
              showSearch
              optionFilterProp="label"
              style={{ width: '100%' }}
              options={subClassifications
                .filter((s: any) => s.category === 'Physical')
                .map((s: { id: number; name: string }) => ({
                value: s.id,
                label: s.name,
              }))}
            />
          </Col>
          <Col xs={24} sm={12} md={4}>
            <Select
              placeholder="Brand"
              value={brandFilter}
              onChange={(v) => {
                setBrandFilter(v)
                setPage(1)
              }}
              allowClear
              showSearch
              optionFilterProp="label"
              style={{ width: '100%' }}
              options={brands.map((b: { id: number; name: string }) => ({
                value: b.id,
                label: b.name,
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

      <Card>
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
            showTotal: (t) => `Total ${t} aset`,
            onChange: (p, ps) => {
              setPage(p)
              setPageSize(ps)
            },
          }}
          scroll={{ x: 1100 }}
        />
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        title={editingAsset ? 'Edit Aset Physical' : 'Tambah Aset Physical'}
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
          initialValues={{ confidentiality: 1, integrity: 1, availability: 1, status: 'Active' }}
        >
          <Card title="Data Aset" size="small" style={{ marginBottom: 16 }}>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="asset_name"
                  label="Nama Aset"
                  rules={[{ required: true, message: 'Nama aset wajib diisi' }]}
                >
                  <Input placeholder="Masukkan nama aset" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="sub_classification_id"
                  label="Sub-Klasifikasi"
                  rules={[{ required: true, message: 'Sub-klasifikasi wajib dipilih' }]}
                >
                  <Select
                    placeholder="Pilih sub-klasifikasi"
                    showSearch
                    optionFilterProp="label"
                    options={subClassifications.map((s: { id: number; name: string }) => ({
                      value: s.id,
                      label: s.name,
                    }))}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={8}>
                <Form.Item name="operating_system" label="Sistem Operasi">
                  <Input placeholder="Linux / Windows" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="os_version" label="Versi OS Lengkap">
                  <Input placeholder="Contoh: Win Server 2019 / Ubuntu 22.04" />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="activation_key" label="Activation Key / SN OS">
                  <Input placeholder="XXXXX-XXXXX-XXXXX" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="brand_id"
                  label="Brand"
                  rules={[{ required: true, message: 'Brand wajib dipilih' }]}
                >
                  <Select
                    placeholder="Pilih brand"
                    showSearch
                    optionFilterProp="label"
                    options={brands.map((b: { id: number; name: string }) => ({
                      value: b.id,
                      label: b.name,
                    }))}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="model" label="Model">
                  <Input placeholder="Masukkan model" />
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
                <Form.Item name="po_number" label="PO Number">
                  <Input placeholder="Masukkan nomor PO" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="owner"
                  label="Pemilik"
                  rules={[{ required: true, message: 'Pemilik wajib diisi' }]}
                >
                  <Input placeholder="Masukkan nama pemilik" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="location_id"
                  label="Lokasi"
                  rules={[{ required: true, message: 'Lokasi wajib dipilih' }]}
                >
                  <Select
                    placeholder="Pilih lokasi"
                    showSearch
                    optionFilterProp="label"
                    options={locations.map((l: { id: number; name: string }) => ({
                      value: l.id,
                      label: l.name,
                    }))}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="status" label="Status">
                  <Select>
                    <Option value="Active">Active</Option>
                    <Option value="Maintenance">Maintenance</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                {editingAsset && (
                  <Form.Item label="Asset No">
                    <Input value={editingAsset.asset_no ?? ''} disabled />
                  </Form.Item>
                )}
              </Col>
            </Row>
          </Card>

          {(isSwitchOrFirewall || isServer) && (
            <Card title={isServer ? "Network & Server Info" : "Network Info"} size="small" style={{ marginBottom: 16 }}>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="management_ip" label="IP Lokal (Management)">
                    <Input placeholder="Contoh: 192.168.1.10" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="ip_public" label="IP Publik">
                    <Input placeholder="Contoh: 203.0.113.5" />
                  </Form.Item>
                </Col>
              </Row>
              {isServer && (
                <>
                  <Divider style={{ margin: '12px 0' }} />
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item name="app_web_type" label="Tipe Web App (Opsional)">
                        <Input placeholder="Nginx, Apache, IIS, dll" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="app_db_type" label="Tipe Database (Opsional)">
                        <Input placeholder="MySQL, PostgreSQL, dll" />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Row gutter={16}>
                    <Col span={12}>
                      <Form.Item name="admin_user" label="Admin Username (Server)">
                        <Input placeholder="Username admin server" />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item name="admin_password" label="Admin Password (Server)">
                        <Input.Password placeholder={editingAsset ? "Kosongkan jika tidak ingin mengubah password" : "Password admin"} />
                      </Form.Item>
                    </Col>
                  </Row>
                </>
              )}
            </Card>
          )}

        </Form>
      </Modal>

      {/* Detail Drawer */}
      <Drawer
        title="Detail Aset Physical"
        placement="right"
        width={700}
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
      >
        {selectedAsset && (() => {
          const isServer = selectedAsset.sub_classification?.name?.toLowerCase().includes('server')
          
          if (isServer) {
            return (
              <Tabs
                activeKey={detailTab}
                onChange={setDetailTab}
                items={[
                  {
                    key: 'data',
                    label: 'Informasi Utama',
                    children: (
                      <div style={{ marginTop: 16 }}>
                        <Descriptions column={2} bordered size="small" style={{ marginTop: 16 }}>
                          <Descriptions.Item label="Hostname">{selectedAsset.hostname || '-'}</Descriptions.Item>
                          <Descriptions.Item label="Management IP">{selectedAsset.management_ip || '-'}</Descriptions.Item>
                          <Descriptions.Item label="IP Public">{selectedAsset.ip_public || '-'}</Descriptions.Item>
                          <Descriptions.Item label="IP Dist/Subnet">{selectedAsset.ip_dist || '-'}</Descriptions.Item>
                          <Descriptions.Item label="Port">{selectedAsset.port || '-'}</Descriptions.Item>
                          
                          <Descriptions.Item label="Tipe Perangkat">{selectedAsset.sub_classification?.name || '-'}</Descriptions.Item>
                          <Descriptions.Item label="Merk">{selectedAsset.brand?.name || '-'}</Descriptions.Item>
                          <Descriptions.Item label="Model">{selectedAsset.model || '-'}</Descriptions.Item>
                          <Descriptions.Item label="Serial Number">{selectedAsset.serial_number || '-'}</Descriptions.Item>
                          
                          <Descriptions.Item label="Lokasi">{selectedAsset.location?.name || '-'}</Descriptions.Item>
                          <Descriptions.Item label="Status Operasional">{selectedAsset.status}</Descriptions.Item>
                          <Descriptions.Item label="Sistem Operasi">{selectedAsset.operating_system || '-'}</Descriptions.Item>
                          <Descriptions.Item label="Versi OS">{selectedAsset.os_version || '-'}</Descriptions.Item>
                          <Descriptions.Item label="Activation Key">{selectedAsset.activation_key || '-'}</Descriptions.Item>
                        </Descriptions>

                        <Divider>Konfigurasi</Divider>
                        <Descriptions column={3} bordered size="small">
                          <Descriptions.Item label="Backup Config">{selectedAsset.status_backup_config}</Descriptions.Item>
                          <Descriptions.Item label="Banner">{selectedAsset.status_banner}</Descriptions.Item>
                          <Descriptions.Item label="SSH/Telnet">{selectedAsset.status_ssh_telnet}</Descriptions.Item>
                        </Descriptions>

                        {selectedAsset.datasheet_url && (
                          <div style={{ marginTop: 16 }}>
                            <Text strong>Datasheet:</Text> <a href={selectedAsset.datasheet_url} target="_blank" rel="noreferrer">{selectedAsset.datasheet_url}</a>
                          </div>
                        )}
                      </div>
                    ),
                  },
                  {
                    key: 'licenses',
                    label: 'Lisensi',
                    children: <LicenseTab assetType="physical-assets" assetId={selectedAsset.id} />,
                  },
                  {
                    key: 'whitelist',
                    label: 'Whitelist Akun',
                    children: <WhitelistTab assetType="physical-assets" assetId={selectedAsset.id} />,
                  },
                  ...( selectedAsset.sub_classification?.name?.toLowerCase().includes('server') ? [{
                    key: 'virtual-machines',
                    label: 'Virtual Machines',
                    children: <VirtualMachineTab hostAssetId={selectedAsset.id} />
                  }] : []),
                  {
                    key: 'maintenance',
                    label: 'Maintenance & Healthy Check',
                    children: <MaintenanceTab assetType="physical" assetId={selectedAsset.id} />,
                  },
                  {
                    key: 'change-log',
                    label: 'Riwayat Perubahan Data',
                    children: <AssetChangeLogTab subjectType="App\Models\PhysicalAsset" subjectId={selectedAsset.id} />,
                  },
                ]}
              />
            )
          }

          return (
          <Tabs
            activeKey={detailTab}
            onChange={setDetailTab}
            items={[
              {
                key: 'data',
                label: 'Data Aset',
                children: (
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <PhotoSection asset={selectedAsset} />
                    <Descriptions bordered column={2} size="small">
                      {detailDescriptions.map((item, idx) => (
                        <Descriptions.Item key={idx} label={item.label} span={item.label === 'Nama Aset' || item.label === 'Risk Level' ? 2 : 1}>
                          {item.children}
                        </Descriptions.Item>
                      ))}
                    </Descriptions>
                  </div>
                ),
              },
              {
                key: 'maintenance',
                label: 'Pemeliharaan & Healthy Check',
                children: <MaintenanceTab assetType="physical" assetId={selectedAsset.id} />,
              },
              {
                key: 'licenses',
                label: 'Lisensi',
                children: <LicenseTab assetType="physical-assets" assetId={selectedAsset.id} />,
              },
              {
                key: 'whitelist',
                label: 'Whitelist Akun',
                children: <WhitelistTab assetType="physical-assets" assetId={selectedAsset.id} />,
              },
              {
                key: 'change-log',
                label: 'Riwayat Perubahan Data',
                children: <AssetChangeLogTab subjectType="App\Models\PhysicalAsset" subjectId={selectedAsset.id} />,
              },
            ]}
          />
        )})()}
      </Drawer>

      {/* Add Maintenance Schedule Modal */}
      <Modal
        title="Tambah Jadwal Pemeliharaan"
        open={schedModalOpen}
        onOk={handleAddSchedule}
        onCancel={() => setSchedModalOpen(false)}
        confirmLoading={createSchedMutation.isPending}
        destroyOnClose
      >
        <Form form={schedForm} layout="vertical">
          <Form.Item
            name="maintenance_type"
            label="Tipe Pemeliharaan"
            rules={[{ required: true, message: 'Wajib diisi' }]}
          >
            <Select placeholder="Pilih tipe">
              <Option value="Preventive">Preventive</Option>
              <Option value="Corrective">Corrective</Option>
              <Option value="Predictive">Predictive</Option>
            </Select>
          </Form.Item>
          <Form.Item name="description" label="Deskripsi">
            <Input.TextArea rows={3} placeholder="Deskripsi pemeliharaan" />
          </Form.Item>
          <Form.Item
            name="scheduled_date"
            label="Tanggal Terjadwal"
            rules={[{ required: true, message: 'Wajib diisi' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="assigned_to" label="Penanggung Jawab">
            <Input placeholder="Nama penanggung jawab" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Add Maintenance Log Modal */}
      <Modal
        title="Tambah Log Pemeliharaan"
        open={logModalOpen}
        onOk={handleAddLog}
        onCancel={() => setLogModalOpen(false)}
        confirmLoading={createLogMutation.isPending}
        destroyOnClose
      >
        <Form form={logForm} layout="vertical">
          <Form.Item
            name="action"
            label="Aksi"
            rules={[{ required: true, message: 'Wajib diisi' }]}
          >
            <Select placeholder="Pilih aksi">
              <Option value="Repair">Repair</Option>
              <Option value="Replace">Replace</Option>
              <Option value="Clean">Clean</Option>
              <Option value="Inspect">Inspect</Option>
              <Option value="Upgrade">Upgrade</Option>
            </Select>
          </Form.Item>
          <Form.Item name="notes" label="Catatan">
            <Input.TextArea rows={3} placeholder="Catatan tambahan" />
          </Form.Item>
          <Form.Item
            name="performed_date"
            label="Tanggal Pelaksanaan"
            rules={[{ required: true, message: 'Wajib diisi' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="performed_by" label="Dilakukan Oleh">
            <Input placeholder="Nama pelaksana" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
