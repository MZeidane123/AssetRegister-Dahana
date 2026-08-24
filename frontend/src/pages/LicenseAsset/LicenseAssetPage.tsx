import { useState, useEffect } from 'react'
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
  Popconfirm,
  message,
  Row,
  Col,
  Typography,
  InputNumber,
  Card,
  DatePicker,
  Badge,
  Progress,
  Statistic,
  Space,
  Tabs,
} from 'antd'
import AssetChangeLogTab from '@/components/AssetTabs/AssetChangeLogTab'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import {
  useLicenseAssets,
  useCreateLicenseAsset,
  useUpdateLicenseAsset,
  useDeleteLicenseAsset,
  useSeatUsage,
} from '@/api/useLicenseAssets'
import { useVendors } from '@/api/useMasterData'
import type { LicenseAsset } from '@/types'

const { Title } = Typography
const { Option } = Select

const LICENSE_TYPE_OPTIONS = [
  'Sistem Operasi',
  'Business Intelligence',
  'Email/Cloud',
  'Office Suite',
  'Database',
  'Antivirus',
  'Development Tools',
  'Lainnya',
]

const statusColor: Record<string, string> = {
  Aktif: 'green',
  Active: 'green',
  Nonaktif: 'red',
  Inactive: 'red',
  'Expired': 'orange',
}

export default function LicenseAssetPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | undefined>()
  const [vendorFilter, setVendorFilter] = useState<number | undefined>()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingAsset, setEditingAsset] = useState<LicenseAsset | null>(null)
  const [form] = Form.useForm()

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedAsset, setSelectedAsset] = useState<LicenseAsset | null>(null)

  const [searchParams] = useSearchParams()
  const targetId = searchParams.get('id')

  useEffect(() => {
    if (targetId) {
      client.get(`/license-assets/${targetId}`).then((res) => {
        if (res.data) {
          setSelectedAsset(res.data)
          setDrawerOpen(true)
        }
      }).catch((err) => {
        console.error('Failed to load license asset by id from URL', err)
      })
    }
  }, [targetId])

  const { data: vendorsData } = useVendors()
  const vendors = Array.isArray(vendorsData) ? vendorsData : vendorsData?.data ?? []

  const { data: assetsData, isLoading } = useLicenseAssets({
    page,
    per_page: pageSize,
    search,
    status: statusFilter,
    vendor_id: vendorFilter,
  })

  const createMutation = useCreateLicenseAsset()
  const updateMutation = useUpdateLicenseAsset()
  const deleteMutation = useDeleteLicenseAsset()

  const assets = assetsData?.data ?? []
  const total = assetsData?.total ?? 0

  const { data: seatData } = useSeatUsage(selectedAsset?.id ?? 0)

  const resetFilters = () => {
    setSearch('')
    setStatusFilter(undefined)
    setVendorFilter(undefined)
    setPage(1)
  }

  const openCreateModal = () => {
    setEditingAsset(null)
    form.resetFields()
    form.setFieldsValue({ status: 'Aktif', seat_count: 1 })
    setModalOpen(true)
  }

  const openEditModal = (asset: LicenseAsset) => {
    setEditingAsset(asset)
    form.setFieldsValue({
      software_name: asset.software_name,
      license_type: asset.license_type,
      vendor_id: asset.vendor_id,
      license_number: asset.license_number,
      seat_count: asset.seat_count,
      location: asset.location,
      status: asset.status,
      start_date: asset.start_date ? dayjs(asset.start_date) : null,
      end_date: asset.end_date ? dayjs(asset.end_date) : null,
    })
    setModalOpen(true)
  }

  const openDetail = (asset: LicenseAsset) => {
    setSelectedAsset(asset)
    setDrawerOpen(true)
  }

  const handleFormSubmit = async () => {
    try {
      const values = await form.validateFields()
      const payload = {
        ...values,
        start_date: values.start_date?.format('YYYY-MM-DD') ?? null,
        end_date: values.end_date?.format('YYYY-MM-DD') ?? null,
      }
      if (editingAsset) {
        await updateMutation.mutateAsync({ id: editingAsset.id, ...payload })
        message.success('Lisensi berhasil diperbarui')
      } else {
        await createMutation.mutateAsync(payload)
        message.success('Lisensi berhasil ditambahkan')
      }
      setModalOpen(false)
      form.resetFields()
    } catch (err: any) {
      if (err && typeof err === 'object' && 'errorFields' in err) return
      
      if (err.isAxiosError && err.response?.status === 422) {
        const errors = err.response.data.errors
        if (errors) {
          const formErrors = Object.keys(errors).map((key) => ({
            name: key,
            errors: errors[key],
          }))
          form.setFields(formErrors)
          message.error('Mohon periksa kembali isian form Anda (misal: Nomor Lisensi sudah terdaftar)')
          return
        }
      }

      message.error(err?.response?.data?.message || 'Terjadi kesalahan saat menyimpan data')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id)
      message.success('Lisensi berhasil dihapus')
    } catch {
      message.error('Gagal menghapus lisensi')
    }
  }

  const columns: ColumnsType<LicenseAsset> = [
    {
      title: 'No',
      width: 60,
      align: 'center',
      render: (_, __, index) => (page - 1) * pageSize + index + 1,
    },
    {
      title: 'Nama Software',
      dataIndex: 'software_name',
      sorter: (a, b) => a.software_name.localeCompare(b.software_name),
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
      title: 'Jenis Lisensi',
      dataIndex: 'license_type',
      render: (text) => text ? <Tag>{text}</Tag> : '-',
    },
    {
      title: 'Vendor',
      dataIndex: ['vendor', 'name'],
      render: (name) => name || '-',
    },
    {
      title: 'Nomor Lisensi',
      dataIndex: 'license_number',
      render: (text) => text || '-',
    },
    {
      title: 'Seat (Sisa / Total)',
      key: 'seat_usage',
      align: 'center',
      render: (_, record) => {
        const total = record.seat_count
        const available = record.available_seats ?? 0
        
        let color = '#52c41a' // Green
        if (available === 0) color = '#f5222d' // Red
        else if (available <= 2) color = '#faad14' // Yellow
        
        return (
          <Space>
            <Tag color={color}>{available}</Tag>
            <span>/</span>
            <Badge count={total} style={{ backgroundColor: '#1890ff' }} overflowCount={9999} />
          </Space>
        )
      },
    },
    {
      title: 'Lokasi',
      dataIndex: 'location',
      render: (text) => text || '-',
    },
    {
      title: 'Tgl Mulai',
      dataIndex: 'start_date',
      key: 'start_date',
      width: 120,
      render: (date: string | null) => (date ? dayjs(date).format('DD MMM YYYY') : '-'),
    },
    {
      title: 'Tgl Berakhir',
      dataIndex: 'end_date',
      key: 'end_date',
      width: 135,
      sorter: (a, b) => {
        if (!a.end_date) return 1
        if (!b.end_date) return -1
        return dayjs(a.end_date).unix() - dayjs(b.end_date).unix()
      },
      render: (date: string | null) => {
        if (!date) return '-'
        const end = dayjs(date)
        const isExpired = end.isBefore(dayjs(), 'day')
        const isExpiringSoon = !isExpired && end.diff(dayjs(), 'day') <= 90

        return (
          <div>
            <span style={{ fontWeight: isExpired || isExpiringSoon ? 600 : 400 }}>
              {end.format('DD MMM YYYY')}
            </span>
            {isExpired && (
              <div>
                <Tag color="red" style={{ fontSize: 10, marginTop: 2 }}>Expired</Tag>
              </div>
            )}
            {isExpiringSoon && (
              <div>
                <Tag color="orange" style={{ fontSize: 10, marginTop: 2 }}>Segera Habis</Tag>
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
      render: (status: string) => (
        <Tag color={statusColor[status] ?? 'default'}>{status}</Tag>
      ),
    },
    {
      title: 'Aksi',
      width: 100,
      align: 'center',
      render: (_, record) => (
        <div style={{ display: 'flex', gap: 4, justifyContent: 'center' }}>
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => openDetail(record)}
          />
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
          />
          <Popconfirm
            title="Hapus lisensi ini?"
            description={`Hapus "${record.software_name}"?`}
            onConfirm={() => handleDelete(record.id)}
            okText="Hapus"
            cancelText="Batal"
            okButtonProps={{ danger: true }}
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </div>
      ),
    },
  ]

  const detailDescriptions: { label: string; children: React.ReactNode; span?: number }[] = selectedAsset
    ? [
        { label: 'Nomor Aset', children: selectedAsset.asset_no || '-' },
        { label: 'Nama Software', children: selectedAsset.software_name },
        { label: 'Jenis Lisensi', children: selectedAsset.license_type || '-' },
        { label: 'Vendor', children: selectedAsset.vendor?.name || '-' },
        { label: 'Nomor Lisensi', children: selectedAsset.license_number || '-' },
        { label: 'Seat Count', children: selectedAsset.seat_count },
        { label: 'Lokasi', children: selectedAsset.location || '-' },
        {
          label: 'Status',
          children: (
            <Tag color={statusColor[selectedAsset.status] ?? 'default'}>
              {selectedAsset.status}
            </Tag>
          ),
        },
        {
          label: 'Tanggal Mulai',
          children: selectedAsset.start_date
            ? dayjs(selectedAsset.start_date).format('DD MMM YYYY')
            : '-',
        },
        {
          label: 'Tanggal Berakhir',
          children: selectedAsset.end_date
            ? dayjs(selectedAsset.end_date).format('DD MMM YYYY')
            : '-',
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
          Manajemen Aset Lisensi Software
        </Title>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
            Tambah Aset
          </Button>
        </Space>
      </div>

      <Card size="small" style={{ marginBottom: 16, borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <Row gutter={[12, 12]}>
          <Col xs={24} sm={12} md={8}>
            <Input
              placeholder="Cari nama software / nomor lisensi..."
              prefix={<SearchOutlined />}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={5}>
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
              <Option value="Inactive">Inactive</Option>
              <Option value="Expired">Expired</Option>
            </Select>
          </Col>
          <Col xs={24} sm={12} md={5}>
            <Select
              placeholder="Vendor"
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
            <Button icon={<ReloadOutlined />} onClick={resetFilters} block />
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
            showTotal: (t) => `Total ${t} lisensi`,
            onChange: (p, ps) => {
              setPage(p)
              setPageSize(ps)
            },
          }}
          scroll={{ x: 1000 }}
        />
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        title={editingAsset ? 'Edit Lisensi' : 'Tambah Lisensi'}
        open={modalOpen}
        onOk={handleFormSubmit}
        onCancel={() => {
          setModalOpen(false)
          form.resetFields()
        }}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        width={700}
        okText={editingAsset ? 'Simpan' : 'Tambah'}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ status: 'Active', seat_count: 1 }}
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
                name="software_name"
                label="Software Name"
                rules={[{ required: true, message: 'Nama software wajib diisi' }]}
              >
                <Input placeholder="Masukkan nama software" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="license_type" label="Jenis Lisensi">
                <Select placeholder="Pilih jenis lisensi" allowClear>
                  {LICENSE_TYPE_OPTIONS.map((opt) => (
                    <Option key={opt} value={opt}>
                      {opt}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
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
          </Row>
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="license_number" label="Nomor / Key Lisensi (Product Key)">
                <Input placeholder="Contoh: DMNP8-PCYCK-FHJ2-V8MDD-CBCQT (opsional)" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="seat_count"
                label="Seat Count"
                rules={[{ required: true, message: 'Seat count wajib diisi' }]}
              >
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="location" label="Lokasi">
                <Input placeholder="Masukkan lokasi" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="status" label="Status">
                <Select>
                  <Option value="Active">Active</Option>
                  <Option value="Inactive">Inactive</Option>
                  <Option value="Expired">Expired</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="start_date" label="Tanggal Mulai">
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="end_date"
                label="Tanggal Berakhir"
                dependencies={['start_date']}
                rules={[
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      const start = getFieldValue('start_date')
                      if (!value || !start || value.isAfter(start) || value.isSame(start, 'day')) {
                        return Promise.resolve()
                      }
                      return Promise.reject(new Error('Tanggal berakhir harus setelah tanggal mulai'))
                    },
                  }),
                ]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Detail Drawer */}
      <Drawer
        title={selectedAsset?.software_name ?? 'Detail Lisensi'}
        width={700}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        destroyOnClose
      >
        {selectedAsset && (
          <Tabs defaultActiveKey="1">
            <Tabs.TabPane tab="Informasi & Seat Usage" key="1">
              <Descriptions bordered column={2} size="small" style={{ marginBottom: 24, marginTop: 12 }}>
                {detailDescriptions.map((item, idx) => (
                  <Descriptions.Item
                    key={idx}
                    label={item.label}
                    span={item.span ?? 1}
                  >
                    {item.children}
                  </Descriptions.Item>
                ))}
              </Descriptions>

              <Card title="Seat Usage" size="small">
                {seatData ? (
                  <Row gutter={16}>
                    <Col span={8}>
                      <Statistic title="Total Seat" value={seatData.total} />
                    </Col>
                    <Col span={8}>
                      <Statistic title="Lokasi" value={seatData.location || '-'} />
                    </Col>
                    <Col span={8}>
                      <Statistic
                        title="Status"
                        value={seatData.status}
                        valueStyle={{ color: statusColor[seatData.status] === 'green' ? '#52c41a' : statusColor[seatData.status] === 'red' ? '#ff4d4f' : undefined }}
                      />
                    </Col>
                    <Col span={24} style={{ marginTop: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span>Kapasitas:</span>
                        <Progress
                          percent={Math.min(100, Math.round(((seatData.allocations?.length || 0) / seatData.total) * 100))}
                          strokeColor={seatData.allocations?.length >= seatData.total ? "#ff4d4f" : "#1890ff"}
                          format={() => `${seatData.total - (seatData.allocations?.length || 0)} seat tersedia`}
                          style={{ flex: 1 }}
                        />
                      </div>
                    </Col>
                    
                    {seatData.allocations && seatData.allocations.length > 0 && (
                      <Col span={24} style={{ marginTop: 24 }}>
                        <Table
                          dataSource={seatData.allocations}
                          rowKey="id"
                          size="small"
                          pagination={{ pageSize: 5 }}
                          columns={[
                            { title: 'Tipe Aset', dataIndex: 'asset_type', key: 'asset_type' },
                            { title: 'Hostname / Nama', dataIndex: 'asset_name', key: 'asset_name' },
                            { title: 'Pengguna', dataIndex: 'user_name', key: 'user_name' },
                            { 
                              title: 'Tanggal Alokasi', 
                              dataIndex: 'assigned_date', 
                              key: 'assigned_date',
                              render: (date) => dayjs(date).format('DD MMM YYYY') 
                            },
                          ]}
                        />
                      </Col>
                    )}
                  </Row>
                ) : (
                  <div style={{ textAlign: 'center', padding: 24 }}>
                    Memuat data seat usage...
                  </div>
                )}
              </Card>
            </Tabs.TabPane>
            <Tabs.TabPane tab="Riwayat Perubahan Data" key="2">
              <AssetChangeLogTab subjectType="App\Models\LicenseAsset" subjectId={selectedAsset.id} />
            </Tabs.TabPane>
          </Tabs>
        )}
      </Drawer>
    </div>
  )
}
