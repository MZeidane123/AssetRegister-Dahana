import { useState, useMemo, useEffect } from 'react'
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
  message,
  Row,
  Col,
  Typography,
  InputNumber,
  Card,
  Dropdown,
  Tooltip,
  DatePicker,
  Badge,
  Empty,
  Space,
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
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import {
  useSoftwareAppAssets,
  useCreateSoftwareAppAsset,
  useUpdateSoftwareAppAsset,
  useDeleteSoftwareAppAsset,
} from '@/api/useSoftwareAppAssets'
import { useLocations, useSubClassifications } from '@/api/useMasterData'
import type { SoftwareAppAsset, MaintenanceLog } from '@/types'
import LicenseTab from '@/components/AssetTabs/LicenseTab'
import WhitelistTab from '@/components/AssetTabs/WhitelistTab'
import AssetChangeLogTab from '@/components/AssetTabs/AssetChangeLogTab'

const { TabPane } = Tabs

const { Title } = Typography
const { Option } = Select

function calculateRiskLevel(c: number, i: number, a: number): 'Low' | 'Medium' | 'High' {
  const total = c + i + a
  if (total >= 8) return 'High'
  if (total >= 6) return 'Medium'
  return 'Low'
}

const riskColor: Record<string, string> = {
  Low: 'green',
  Medium: 'orange',
  High: 'red',
}

export default function SoftwareAppAssetPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string | undefined>()
  const [locationFilter, setLocationFilter] = useState<number | undefined>()
  const [subClassFilter, setSubClassFilter] = useState<number | undefined>()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingAsset, setEditingAsset] = useState<SoftwareAppAsset | null>(null)
  const [form] = Form.useForm()

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedAsset, setSelectedAsset] = useState<SoftwareAppAsset | null>(null)

  const [searchParams] = useSearchParams()
  const targetId = searchParams.get('id')

  useEffect(() => {
    if (targetId) {
      client.get(`/software-app-assets/${targetId}`).then((res) => {
        if (res.data) {
          setSelectedAsset(res.data)
          setDrawerOpen(true)
        }
      }).catch((err) => {
        console.error('Failed to load software asset by id from URL', err)
      })
    }
  }, [targetId])

  const { data: locationsData } = useLocations()
  const { data: subClassData } = useSubClassifications('Software')

  const locations = Array.isArray(locationsData) ? locationsData : locationsData?.data ?? []
  const subClassifications = Array.isArray(subClassData) ? subClassData : subClassData?.data ?? []

  const { data: assetsData, isLoading } = useSoftwareAppAssets({
    page,
    per_page: pageSize,
    search,
    asset_status: statusFilter,
    location_id: locationFilter,
    sub_classification_id: subClassFilter,
  })

  const createMutation = useCreateSoftwareAppAsset()
  const updateMutation = useUpdateSoftwareAppAsset()
  const deleteMutation = useDeleteSoftwareAppAsset()

  const assets = assetsData?.data ?? []
  const total = assetsData?.total ?? 0

  const ciaConf = Form.useWatch('confidentiality', form)
  const ciaInt = Form.useWatch('integrity', form)
  const ciaAvail = Form.useWatch('availability', form)

  const computedRisk = useMemo(() => {
    const c = ciaConf ?? 1
    const i = ciaInt ?? 1
    const a = ciaAvail ?? 1
    return calculateRiskLevel(c, i, a)
  }, [ciaConf, ciaInt, ciaAvail])

  const resetFilters = () => {
    setSearch('')
    setStatusFilter(undefined)
    setLocationFilter(undefined)
    setSubClassFilter(undefined)
    setPage(1)
  }

  const openCreateModal = () => {
    setEditingAsset(null)
    form.resetFields()
    form.setFieldsValue({ confidentiality: 1, integrity: 1, availability: 1 })
    setModalOpen(true)
  }

  const openEditModal = (asset: SoftwareAppAsset) => {
    setEditingAsset(asset)
    form.setFieldsValue({
      asset_name: asset.asset_name,
      ip_address: asset.ip_address,
      sub_classification_id: asset.sub_classification_id,
      owner: asset.owner,
      location_id: asset.location_id,
      confidentiality: asset.confidentiality,
      integrity: asset.integrity,
      availability: asset.availability,
      value: asset.value,
      bpo: asset.bpo,
      last_update: asset.last_update ? dayjs(asset.last_update) : null,
    })
    setModalOpen(true)
  }

  const openDetail = (asset: SoftwareAppAsset) => {
    setSelectedAsset(asset)
    setDrawerOpen(true)
  }

  const handleFormSubmit = async () => {
    try {
      const values = await form.validateFields()
      const payload = {
        ...values,
        last_update: values.last_update ? values.last_update.format('YYYY-MM-DD') : null,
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

  const columns: ColumnsType<SoftwareAppAsset> = [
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
      title: 'IP Address',
      dataIndex: 'ip_address',
      render: (text) => text || '-',
    },
    {
      title: 'Sub-Klasifikasi',
      dataIndex: ['sub_classification', 'name'],
      render: (name) => name ? <Tag>{name}</Tag> : '-',
    },
    {
      title: 'Owner',
      dataIndex: 'owner',
      render: (text) => text || '-',
    },
    {
      title: 'Lokasi',
      dataIndex: ['location', 'name'],
      render: (name) => name || '-',
    },
    {
      title: 'CIA',
      width: 100,
      align: 'center',
      render: (_, record) => (
        <span style={{ fontSize: 12 }}>
          {record.confidentiality}/{record.integrity}/{record.availability}
        </span>
      ),
    },
    {
      title: 'Risk Level',
      dataIndex: 'asset_status',
      align: 'center',
      filters: [
        { text: 'Low', value: 'Low' },
        { text: 'Medium', value: 'Medium' },
        { text: 'High', value: 'High' },
      ],
      onFilter: (value, record) => record.asset_status === value,
      render: (level: string) => <Tag color={riskColor[level]}>{level}</Tag>,
    },

    {
      title: 'BPO',
      dataIndex: 'bpo',
      render: (text) => text || '-',
    },
    {
      title: 'Tech Stack',
      dataIndex: 'tech_stack',
      render: (text) => text ? <Tag color="geekblue">{text}</Tag> : '-',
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

  const maintenanceLogs: MaintenanceLog[] =
    (selectedAsset as unknown as { maintenance_logs?: MaintenanceLog[] })?.maintenance_logs ?? []

  const logColumns: ColumnsType<MaintenanceLog> = [
    { title: 'Aksi', dataIndex: 'action', key: 'action' },
    { title: 'Catatan', dataIndex: 'notes', key: 'notes', render: (t) => t || '-' },
    {
      title: 'Tanggal',
      dataIndex: 'performed_date',
      key: 'performed_date',
      render: (d) => dayjs(d).format('DD MMM YYYY'),
    },
    { title: 'Dilakukan Oleh', dataIndex: 'performed_by', key: 'performed_by', render: (t) => t || '-' },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>
          Manajemen Aset Software & Aplikasi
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
              placeholder="Cari nama aset, IP, BPO..."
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
              placeholder="Risk Level"
              value={statusFilter}
              onChange={(v) => {
                setStatusFilter(v)
                setPage(1)
              }}
              allowClear
              style={{ width: '100%' }}
            >
              <Option value="Low">Low</Option>
              <Option value="Medium">Medium</Option>
              <Option value="High">High</Option>
            </Select>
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
                .filter((s: any) => s.category === 'Software')
                .map((s: { id: number; name: string }) => ({
                value: s.id,
                label: s.name,
              }))}
            />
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
          scroll={{ x: 1200 }}
        />
      </Card>

      <Modal
        title={editingAsset ? 'Edit Aset Software/Aplikasi' : 'Tambah Aset Software/Aplikasi'}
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
          initialValues={{ confidentiality: 1, integrity: 1, availability: 1 }}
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
                  name="ip_address"
                  label="IP Address"
                  rules={[
                    {
                      pattern: /^(\d{1,3}\.){3}\d{1,3}$/,
                      message: 'Format IP Address harus valid dengan tanda titik (contoh: 192.168.110.136)',
                    },
                  ]}
                >
                  <Input placeholder="Contoh: 192.168.110.136" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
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
              <Col span={12}>
                <Form.Item name="owner" label="Owner">
                  <Input placeholder="Masukkan nama pemilik" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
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
              <Col span={12}>
                <Form.Item name="bpo" label="BPO">
                  <Input placeholder="Masukkan BPO" />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="last_update" label="Last Update">
                  <DatePicker style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="tech_stack" label="Tech Stack">
                  <Input placeholder="Contoh: Laravel, React, PostgreSQL" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="value" label="Nilai Capex (IDR)">
                  <InputNumber
                    style={{ width: '100%' }}
                    placeholder="Contoh: 150000000"
                    formatter={(val) => val ? `Rp ${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''}
                    parser={(val) => (val ? val.replace(/Rp\s?|(\.)/g, '') : '') as any}
                    min={0}
                  />
                </Form.Item>
              </Col>
            </Row>

            {editingAsset && (
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item label="Asset No">
                    <Input value={editingAsset.asset_no ?? ''} disabled />
                  </Form.Item>
                </Col>
              </Row>
            )}
          </Card>

          <Card title="Klasifikasi CIA" size="small">
            <Row gutter={24}>
              <Col span={8}>
                <Form.Item name="confidentiality" label="Confidentiality" rules={[{ required: true }]}>
                  <InputNumber min={1} max={3} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="integrity" label="Integrity" rules={[{ required: true }]}>
                  <InputNumber min={1} max={3} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col span={8}>
                <Form.Item name="availability" label="Availability" rules={[{ required: true }]}>
                  <InputNumber min={1} max={3} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>
            <div style={{ textAlign: 'center', marginTop: 8 }}>
              <span style={{ marginRight: 8 }}>Risk Level (otomatis):</span>
              <Badge
                color={riskColor[computedRisk]}
                text={
                  <Tag color={riskColor[computedRisk]} style={{ fontSize: 14 }}>
                    {computedRisk}
                  </Tag>
                }
              />
            </div>
          </Card>
        </Form>
      </Modal>

      <Drawer
        title={selectedAsset ? `Detail Aset: ${selectedAsset.asset_name}` : 'Detail Aset Software/Aplikasi'}
        width={750}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        destroyOnClose
      >
        {selectedAsset && (
          <Tabs defaultActiveKey="1">
            <TabPane tab="Informasi & Teknis" key="1">
              <div style={{ marginTop: 16 }}>
                <Card title="Spesifikasi Aplikasi & Teknis" size="small" style={{ marginBottom: 16 }}>
                  <Descriptions bordered column={2} size="small">
                    <Descriptions.Item label="Nama Aset" span={2}><strong>{selectedAsset.asset_name}</strong></Descriptions.Item>
                    <Descriptions.Item label="Asset No">{selectedAsset.asset_no || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Tech Stack">
                      {selectedAsset.tech_stack ? <Tag color="geekblue">{selectedAsset.tech_stack}</Tag> : '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Sub-Klasifikasi">
                      {selectedAsset.sub_classification?.name ? <Tag>{selectedAsset.sub_classification.name}</Tag> : '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="IP Address / Endpoint">{selectedAsset.ip_address || '-'}</Descriptions.Item>
                  </Descriptions>
                </Card>

                <Card title="Tata Kelola & Finansial" size="small" style={{ marginBottom: 16 }}>
                  <Descriptions bordered column={2} size="small">
                    <Descriptions.Item label="Owner / Pengelola">{selectedAsset.owner || '-'}</Descriptions.Item>
                    <Descriptions.Item label="BPO (Business Process Owner)">{selectedAsset.bpo || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Lokasi Server / Hosting">{selectedAsset.location?.name || '-'}</Descriptions.Item>
                    <Descriptions.Item label="Nilai Capex (IDR)">
                      {selectedAsset.value ? `Rp ${Number(selectedAsset.value).toLocaleString('id-ID')}` : '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Last Update">
                      {selectedAsset.last_update ? dayjs(selectedAsset.last_update).format('DD MMM YYYY') : '-'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Status Operasional">
                      <Tag color={riskColor[selectedAsset.asset_status] || 'blue'}>{selectedAsset.asset_status || 'Active'}</Tag>
                    </Descriptions.Item>
                  </Descriptions>
                </Card>

                <Card title="Klasifikasi CIA & Audit" size="small">
                  <Descriptions bordered column={2} size="small">
                    <Descriptions.Item label="Confidentiality">{selectedAsset.confidentiality} / 3</Descriptions.Item>
                    <Descriptions.Item label="Integrity">{selectedAsset.integrity} / 3</Descriptions.Item>
                    <Descriptions.Item label="Availability">{selectedAsset.availability} / 3</Descriptions.Item>
                    <Descriptions.Item label="Risk Level">
                      <Tag color={riskColor[selectedAsset.asset_status] || 'blue'}>{selectedAsset.asset_status || 'Active'}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Dibuat Pada">{dayjs(selectedAsset.created_at).format('DD MMM YYYY HH:mm')}</Descriptions.Item>
                    <Descriptions.Item label="Terakhir Diperbarui">{dayjs(selectedAsset.updated_at).format('DD MMM YYYY HH:mm')}</Descriptions.Item>
                  </Descriptions>
                </Card>
              </div>
            </TabPane>

            <TabPane tab="Lisensi Terhubung" key="2">
              <div style={{ marginTop: 16 }}>
                <LicenseTab assetType="software-app-assets" assetId={selectedAsset.id} />
              </div>
            </TabPane>

            <TabPane tab="Whitelist Akun" key="3">
              <div style={{ marginTop: 16 }}>
                <WhitelistTab assetType="software-app-assets" assetId={selectedAsset.id} />
              </div>
            </TabPane>

            <TabPane tab="Log Pemeliharaan" key="4">
              <div style={{ marginTop: 16 }}>
                <Table
                  columns={logColumns}
                  dataSource={maintenanceLogs}
                  rowKey="id"
                  size="small"
                  pagination={false}
                  locale={{ emptyText: <Empty description="Belum ada log pemeliharaan" /> }}
                />
              </div>
            </TabPane>

            <TabPane tab="Riwayat Perubahan Data" key="5">
              <div style={{ marginTop: 16 }}>
                <AssetChangeLogTab subjectType="App\Models\SoftwareAppAsset" subjectId={selectedAsset.id} />
              </div>
            </TabPane>
          </Tabs>
        )}
      </Drawer>
    </div>
  )
}
