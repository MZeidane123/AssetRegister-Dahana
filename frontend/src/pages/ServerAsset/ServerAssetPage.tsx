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
  Tabs,
  Popconfirm,
  message,
  Row,
  Col,
  Typography,
  Space,
  Divider,
  Card,
  AutoComplete,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
  ReloadOutlined,
  DatabaseOutlined,
} from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'

import {
  useServerAssets,
  useCreateServerAsset,
  useUpdateServerAsset,
  useDeleteServerAsset,
} from '@/api/useServerAssets'
import { useSubClassifications, useBrands, useLocations } from '@/api/useMasterData'
import type { ServerAsset } from '@/types'

import LicenseTab from '@/components/AssetTabs/LicenseTab'
import MaintenanceTab from '@/components/AssetTabs/MaintenanceTab'
import VirtualMachineTab from '@/components/AssetTabs/VirtualMachineTab'
import WhitelistTab from '@/components/AssetTabs/WhitelistTab'
import AssetChangeLogTab from '@/components/AssetTabs/AssetChangeLogTab'

const { Title, Text } = Typography
const { TabPane } = Tabs

export default function ServerAssetPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [isDrawerVisible, setIsDrawerVisible] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [selectedAsset, setSelectedAsset] = useState<ServerAsset | null>(null)

  const [searchParams] = useSearchParams()
  const targetId = searchParams.get('id')

  useEffect(() => {
    if (targetId) {
      client.get(`/physical-assets/${targetId}`).then((res) => {
        if (res.data) {
          setSelectedAsset(res.data)
          setIsDrawerVisible(true)
        }
      }).catch((err) => {
        console.error('Failed to load server asset by id from URL', err)
      })
    }
  }, [targetId])

  const [form] = Form.useForm()

  const { data, isLoading } = useServerAssets({
    page,
    search,
    status: statusFilter,
  })

  const createMutation = useCreateServerAsset()
  const updateMutation = useUpdateServerAsset()
  const deleteMutation = useDeleteServerAsset()

  const { data: classifications } = useSubClassifications()
  const { data: brands } = useBrands()
  const { data: locations } = useLocations()
  const handleSearch = (val: string) => {
    setSearch(val)
    setPage(1)
  }

  const openModal = (record?: ServerAsset) => {
    if (record) {
      setEditingId(record.id)
      form.setFieldsValue({
        ...record,
      })
    } else {
      setEditingId(null)
      form.resetFields()
      const serverClass = classifications?.find((c: any) => c.name.toLowerCase().includes('server'))
      form.setFieldsValue({
        status: 'Active',
        status_backup_config: 'N/A',
        status_banner: 'N/A',
        status_ssh_telnet: 'N/A',
        sub_classification_id: serverClass?.id,
      })
    }
    setIsModalVisible(true)
  }

  const closeModal = () => {
    setIsModalVisible(false)
    form.resetFields()
  }

  const openDrawer = (record: ServerAsset) => {
    setSelectedAsset(record)
    setIsDrawerVisible(true)
  }

  const closeDrawer = () => {
    setIsDrawerVisible(false)
    setSelectedAsset(null)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const payload = {
        ...values,
        asset_name: values.asset_name || values.hostname || 'Server Asset',
      }
      
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, data: payload })
        message.success('Aset berhasil diperbarui')
      } else {
        await createMutation.mutateAsync(payload)
        message.success('Aset berhasil ditambahkan')
      }
      closeModal()
    } catch (error: any) {
      if (error?.errorFields) return
      message.error(error?.response?.data?.message || 'Gagal menyimpan aset')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id)
      message.success('Aset berhasil dihapus')
      if (selectedAsset?.id === id) closeDrawer()
    } catch (error) {
      console.error(error)
    }
  }

  const columns: ColumnsType<ServerAsset> = [
    {
      title: 'No',
      key: 'no',
      width: 60,
      render: (_, __, index) => (page - 1) * 10 + index + 1,
    },
    {
      title: 'Hostname / Nama',
      dataIndex: 'hostname',
      key: 'hostname',
      render: (text, record) => (
        <Space>
          <DatabaseOutlined style={{ color: '#52c41a' }} />
          <a onClick={() => openDrawer(record)}>{text || record.asset_name || '-'}</a>
        </Space>
      ),
    },
    {
      title: 'Management IP Address',
      dataIndex: 'management_ip',
      key: 'management_ip',
      render: (text) => text ? <Tag color="blue">{text}</Tag> : '-',
    },
    {
      title: 'IP Public',
      dataIndex: 'ip_public',
      key: 'ip_public',
      render: (text) => text || '-',
    },
    {
      title: 'Port',
      dataIndex: 'port',
      key: 'port',
      render: (text) => text || '-',
    },
    {
      title: 'IP Dist',
      dataIndex: 'ip_dist',
      key: 'ip_dist',
      render: (text) => text || '-',
    },
    {
      title: 'Serial Number',
      dataIndex: 'serial_number',
      key: 'serial_number',
      render: (text) => text || '-',
    },
    {
      title: 'Type Perangkat',
      key: 'type',
      render: (_, record) => record.sub_classification?.name || '-',
    },
    {
      title: 'Merk',
      key: 'merk',
      render: (_, record) => record.brand?.name || '-',
    },
    {
      title: 'Model',
      dataIndex: 'model',
      key: 'model',
      render: (text) => text || '-',
    },
    {
      title: 'Area',
      key: 'area',
      render: (_, record) => record.location?.name || '-',
    },
    {
      title: 'Lokasi',
      key: 'lokasi',
      render: (_, record) => record.location?.name || '-',
    },
    {
      title: 'Status Backup Config',
      dataIndex: 'status_backup_config',
      key: 'status_backup_config',
      render: (text) => text || '-',
    },
    {
      title: 'Banner',
      dataIndex: 'status_banner',
      key: 'status_banner',
      render: (text) => text || '-',
    },
    {
      title: 'SSH & Telnet',
      dataIndex: 'status_ssh_telnet',
      key: 'status_ssh_telnet',
      render: (text) => text || '-',
    },

    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colors: Record<string, string> = {
          Active: 'success',
          Inactive: 'default',
          Maintenance: 'warning',
          Disposed: 'error',
        }
        return <Tag color={colors[status]}>{status}</Tag>
      },
    },
    {
      title: 'Aksi',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} onClick={() => openDrawer(record)} />
          <Button type="text" icon={<EditOutlined />} onClick={() => openModal(record)} />
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <Title level={4} style={{ margin: 0 }}>Aset Server & Jaringan</Title>
          <Text type="secondary" style={{ fontSize: 13 }}>Kelola daftar Server fisik, Virtual Machine, dan perangkat jaringan</Text>
        </div>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>
            Tambah Aset
          </Button>
        </Space>
      </div>

      <Card size="small" style={{ marginBottom: 16, borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <Row gutter={[12, 12]}>
          <Col xs={24} md={8}>
            <Input
              placeholder="Cari SN, Hostname, atau IP..."
              prefix={<SearchOutlined />}
              allowClear
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </Col>
          <Col xs={24} md={4}>
            <Select
              style={{ width: '100%' }}
              placeholder="Filter Status"
              allowClear
              onChange={setStatusFilter}
              options={[
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
                { label: 'Maintenance', value: 'Maintenance' },
              ]}
            />
          </Col>
          <Col xs={24} md={4}>
            <Button icon={<ReloadOutlined />} onClick={() => { setSearch(''); setStatusFilter(''); setPage(1) }}>
              Reset
            </Button>
          </Col>
        </Row>
      </Card>

      <Card
        styles={{ body: { padding: 0 } }}
        style={{ borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)', overflow: 'hidden' }}
      >
        <Table
          columns={columns}
          dataSource={data?.data}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: page,
            total: data?.total || 0,
            pageSize: 10,
            onChange: (p) => setPage(p),
          }}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      {/* MODAL FORM */}
      <Modal
        title={editingId ? 'Edit Server / Network Asset' : 'Tambah Server / Network Asset'}
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={closeModal}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        width={800}
      >
        <Form form={form} layout="vertical">

          {editingId && (
            <Row gutter={16}>
              <Col span={24}>
                <Form.Item name="asset_no" label="Nomor Aset">
                  <Input disabled />
                </Form.Item>
              </Col>
            </Row>
          )}
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="hostname" label="Hostname" rules={[{ required: true, message: 'Hostname wajib diisi' }]}>
                <Input placeholder="Contoh: SRV-APP-01" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="management_ip" label="Management IP Address">
                <Input placeholder="Contoh: 192.168.1.10" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="ip_public" label="IP Public">
                <Input placeholder="Contoh: 103.10.x.x" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="port"
                label="Port Server"
                tooltip="Gunakan tanda koma untuk memisahkan beberapa port (contoh: 80, 443, 8080)"
              >
                <Input placeholder="Contoh: 80, 443, 8080, 22" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="ip_dist" label="IP Dist / Subnet">
                <Input placeholder="Contoh: 192.168.20.0/24" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="operating_system" label="Sistem Operasi (OS)">
                <Input placeholder="Linux / Windows" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="os_version" label="Versi OS Lengkap">
                <Input placeholder="Contoh: Ubuntu 22.04 LTS / Win Server 2019" />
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
              <Form.Item name="sub_classification_id" label="Tipe Perangkat">
                <Select
                  options={classifications
                    ?.filter((c: any) => c.name.toLowerCase().includes('server'))
                    .map((c: any) => ({ label: c.name, value: c.id }))}
                  placeholder="Pilih Tipe"
                  disabled
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="brand_id" label="Merk">
                <Select
                  options={brands?.map((b: any) => ({ label: b.name, value: b.id }))}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="model" label="Model">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="serial_number" label="Serial Number">
                <Input />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={24}>
              <Form.Item name="location_id" label="Lokasi / Area">
                <Select
                  options={locations?.map((l: any) => ({ label: l.name, value: l.id }))}
                />
              </Form.Item>
            </Col>
          </Row>

          <Divider>Status Konfigurasi</Divider>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="status_backup_config" label="Backup Config">
                <AutoComplete options={[
                  { value: 'Done' },
                  { value: 'N/A' },
                  { value: 'Pending' },
                ]} placeholder="Pilih atau ketik status..." />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="status_banner" label="Banner">
                <AutoComplete options={[
                  { value: 'Done' },
                  { value: 'N/A' },
                  { value: 'Pending' },
                ]} placeholder="Pilih atau ketik status..." />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="status_ssh_telnet" label="SSH & Telnet">
                <AutoComplete options={[
                  { value: 'Done' },
                  { value: 'N/A' },
                  { value: 'Pending' },
                ]} placeholder="Pilih atau ketik status..." />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="datasheet_url" label="Datasheet URL">
                <Input placeholder="https://..." />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="status" label="Status Operasional">
                <Select options={[
                  { label: 'Active', value: 'Active' },
                  { label: 'Inactive', value: 'Inactive' },
                  { label: 'Maintenance', value: 'Maintenance' },
                  { label: 'Disposed', value: 'Disposed' },
                ]} />
              </Form.Item>
            </Col>
          </Row>

        </Form>
      </Modal>

      {/* DRAWER DETAIL */}
      <Drawer
        title={selectedAsset?.hostname || 'Detail Aset'}
        placement="right"
        width={700}
        onClose={closeDrawer}
        open={isDrawerVisible}
        extra={
          <Space>
            <Button icon={<EditOutlined />} onClick={() => openModal(selectedAsset!)}>Edit</Button>
            <Popconfirm
              title="Hapus aset ini?"
              onConfirm={() => handleDelete(selectedAsset!.id)}
              okText="Ya, Hapus"
              cancelText="Batal"
            >
              <Button danger icon={<DeleteOutlined />}>Hapus</Button>
            </Popconfirm>
          </Space>
        }
      >
        {selectedAsset && (
          <Tabs defaultActiveKey="1">
            <TabPane tab="Informasi Utama" key="1">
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
            </TabPane>
            
            <TabPane tab="Lisensi" key="2">
              <div style={{ marginTop: 16 }}>
                <LicenseTab assetType="server-assets" assetId={selectedAsset.id} />
              </div>
            </TabPane>
            
            <TabPane tab="Whitelist Akun" key="whitelist">
              <div style={{ marginTop: 16 }}>
                <WhitelistTab assetType="server-assets" assetId={selectedAsset.id} />
              </div>
            </TabPane>
            

            {/* Tab Virtual Machine: HANYA tampil untuk sub-klasifikasi SERVER */}
            {selectedAsset.sub_classification?.name?.toLowerCase().includes('server') && (
              <TabPane tab="Virtual Machines" key="3">
                <div style={{ marginTop: 16 }}>
                  <VirtualMachineTab hostAssetId={selectedAsset.id} />
                </div>
              </TabPane>
            )}
            
            <TabPane tab="Maintenance & Healthy Check" key="4">
              <div style={{ marginTop: 16 }}>
                <MaintenanceTab assetType="server" assetId={selectedAsset.id} />
              </div>
            </TabPane>

            <TabPane tab="Riwayat Perubahan Data" key="5">
              <div style={{ marginTop: 16 }}>
                <AssetChangeLogTab subjectType="App\Models\PhysicalAsset" subjectId={selectedAsset.id} />
              </div>
            </TabPane>
          </Tabs>
        )}
      </Drawer>
    </div>
  )
}
