import { useState } from 'react'
import {
  Tabs,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Space,
  Typography,
  Popconfirm,
  message,
  Tag,
  Card,
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import {
  useSubClassifications,
  useCreateSubClassification,
  useUpdateSubClassification,
  useDeleteSubClassification,
  useBrands,
  useCreateBrand,
  useUpdateBrand,
  useDeleteBrand,
  useLocations,
  useCreateLocation,
  useUpdateLocation,
  useDeleteLocation,
  useVendors,
  useCreateVendor,
  useUpdateVendor,
  useDeleteVendor,
} from '@/api/useMasterData'

const { Title } = Typography

const CATEGORY_OPTIONS = [
  { label: 'Information', value: 'Information' },
  { label: 'Physical', value: 'Physical' },
  { label: 'Software', value: 'Software' },
  { label: 'People', value: 'People' },
  { label: 'Services', value: 'Services' },
  { label: 'Intangible', value: 'Intangible' },
]

const CATEGORY_COLORS: Record<string, string> = {
  Information: 'blue',
  Physical: 'green',
  Software: 'purple',
  People: 'orange',
  Services: 'cyan',
  Intangible: 'magenta',
}

interface SubClassification {
  id: number
  category: string
  name: string
  description?: string
}

interface SimpleItem {
  id: number
  name: string
}

// ─── Sub Classifications Tab ────────────────────────────────────────────
function SubClassificationsTab() {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<SubClassification | null>(null)
  const [form] = Form.useForm()

  const { data, isLoading } = useSubClassifications()
  const createMutation = useCreateSubClassification()
  const updateMutation = useUpdateSubClassification()
  const deleteMutation = useDeleteSubClassification()

  const items: SubClassification[] = data?.data ?? data ?? []

  const openAdd = () => {
    setEditing(null)
    form.resetFields()
    setModalOpen(true)
  }

  const openEdit = (record: SubClassification) => {
    setEditing(record)
    form.setFieldsValue(record)
    setModalOpen(true)
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, ...values })
        message.success('Sub Classification berhasil diperbarui')
      } else {
        await createMutation.mutateAsync(values)
        message.success('Sub Classification berhasil ditambahkan')
      }
      setModalOpen(false)
    } catch (err: any) {
      if (err?.errorFields) return
      message.error(err?.response?.data?.message || 'Terjadi kesalahan')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id)
      message.success('Sub Classification berhasil dihapus')
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Gagal menghapus')
    }
  }

  const columns = [
    {
      title: 'No',
      width: 60,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: 'Kategori',
      dataIndex: 'category',
      key: 'category',
      render: (cat: string) => <Tag color={CATEGORY_COLORS[cat] || 'default'}>{cat}</Tag>,
    },
    {
      title: 'Nama',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Deskripsi',
      dataIndex: 'description',
      key: 'description',
      render: (text: string) => text || '-',
    },
    {
      title: 'Aksi',
      key: 'actions',
      width: 120,
      render: (_: any, record: SubClassification) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm
            title="Hapus sub classification ini?"
            onConfirm={() => handleDelete(record.id)}
            okText="Ya"
            cancelText="Batal"
          >
            <Button type="link" danger size="small" icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
          Tambah Sub Classification
        </Button>
      </div>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={items}
        loading={isLoading}
        pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t) => `Total ${t} data` }}
      />
      <Modal
        title={editing ? 'Edit Sub Classification' : 'Tambah Sub Classification'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        okText="Simpan"
        cancelText="Batal"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="category" label="Kategori" rules={[{ required: true, message: 'Pilih kategori' }]}>
            <Select placeholder="Pilih kategori" options={CATEGORY_OPTIONS} />
          </Form.Item>
          <Form.Item
            name="name"
            label="Nama"
            rules={[{ required: true, message: 'Nama wajib diisi' }]}
          >
            <Input placeholder="Masukkan nama" />
          </Form.Item>
          <Form.Item name="description" label="Deskripsi">
            <Input.TextArea rows={3} placeholder="Masukkan deskripsi (opsional)" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

// ─── Simple CRUD Tab (Brands / Locations / Vendors) ────────────────────
interface SimpleCrudTabProps {
  title: string
  addLabel: string
  queryKey: string
  useData: () => any
  useCreate: () => any
  useUpdate: () => any
  useDelete: () => any
  emptyText?: string
}

function SimpleCrudTab({
  title,
  addLabel,
  useData,
  useCreate,
  useUpdate,
  useDelete,
}: SimpleCrudTabProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<SimpleItem | null>(null)
  const [form] = Form.useForm()

  const { data, isLoading } = useData()
  const createMutation = useCreate()
  const updateMutation = useUpdate()
  const deleteMutation = useDelete()

  const items: SimpleItem[] = data?.data ?? data ?? []

  const openAdd = () => {
    setEditing(null)
    form.resetFields()
    setModalOpen(true)
  }

  const openEdit = (record: SimpleItem) => {
    setEditing(record)
    form.setFieldsValue(record)
    setModalOpen(true)
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, name: values.name })
        message.success(`${title} berhasil diperbarui`)
      } else {
        await createMutation.mutateAsync({ name: values.name })
        message.success(`${title} berhasil ditambahkan`)
      }
      setModalOpen(false)
    } catch (err: any) {
      if (err?.errorFields) return
      message.error(err?.response?.data?.message || 'Terjadi kesalahan')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id)
      message.success(`${title} berhasil dihapus`)
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Gagal menghapus')
    }
  }

  const columns = [
    {
      title: 'No',
      width: 60,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: 'Nama',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Aksi',
      key: 'actions',
      width: 120,
      render: (_: any, record: SimpleItem) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm
            title={`Hapus ${title.toLowerCase()} ini?`}
            onConfirm={() => handleDelete(record.id)}
            okText="Ya"
            cancelText="Batal"
          >
            <Button type="link" danger size="small" icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
          {addLabel}
        </Button>
      </div>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={items}
        loading={isLoading}
        pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t) => `Total ${t} data` }}
      />
      <Modal
        title={editing ? `Edit ${title}` : `Tambah ${title}`}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        okText="Simpan"
        cancelText="Batal"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="Nama"
            rules={[{ required: true, message: 'Nama wajib diisi' }]}
          >
            <Input placeholder="Masukkan nama" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

// ─── Main Page ──────────────────────────────────────────────────────────
export default function MasterDataPage() {
  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>
        Master Data
      </Title>
      <Card>
        <Tabs
          defaultActiveKey="sub-classifications"
          items={[
            {
              key: 'sub-classifications',
              label: 'Sub Classifications',
              children: <SubClassificationsTab />,
            },
            {
              key: 'brands',
              label: 'Brands',
              children: (
                <SimpleCrudTab
                  title="Brand"
                  addLabel="Tambah Brand"
                  queryKey="brands"
                  useData={useBrands}
                  useCreate={useCreateBrand}
                  useUpdate={useUpdateBrand}
                  useDelete={useDeleteBrand}
                />
              ),
            },
            {
              key: 'locations',
              label: 'Locations',
              children: (
                <SimpleCrudTab
                  title="Lokasi"
                  addLabel="Tambah Lokasi"
                  queryKey="locations"
                  useData={useLocations}
                  useCreate={useCreateLocation}
                  useUpdate={useUpdateLocation}
                  useDelete={useDeleteLocation}
                />
              ),
            },
            {
              key: 'vendors',
              label: 'Vendors',
              children: (
                <SimpleCrudTab
                  title="Vendor"
                  addLabel="Tambah Vendor"
                  queryKey="vendors"
                  useData={useVendors}
                  useCreate={useCreateVendor}
                  useUpdate={useUpdateVendor}
                  useDelete={useDeleteVendor}
                />
              ),
            },
          ]}
        />
      </Card>
    </div>
  )
}
