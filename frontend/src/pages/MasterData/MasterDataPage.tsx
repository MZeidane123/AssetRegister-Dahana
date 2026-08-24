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
  Switch,
  AutoComplete,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  MinusCircleOutlined,
  KeyOutlined,
  SearchOutlined,
} from '@ant-design/icons'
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
import {
  useEmployees,
  useCreateEmployee,
  useUpdateEmployee,
  useDeleteEmployee,
} from '@/api/useEmployees'

const { Title, Text } = Typography

const CATEGORY_OPTIONS = [
  { label: 'Information', value: 'Information' },
  { label: 'Physical', value: 'Physical' },
  { label: 'Software', value: 'Software' },
  { label: 'People', value: 'People' },
  { label: 'Services', value: 'Services' },
  { label: 'Intangible', value: 'Intangible' },
]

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
      render: (cat: string) => <Tag style={{ fontWeight: 500 }}>{cat}</Tag>,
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

// ─── Employees & Accounts Tab ───────────────────────────────────────────
const PRESET_ACCOUNT_TYPES = [
  'VPN',
  'SPOS',
  'Email',
  'Active Directory',
  'ERP / SAP',
  'Database',
  'Ticketing',
  'GitHub / GitLab',
  'Lainnya',
]

const ACCOUNT_TYPE_COLORS: Record<string, string> = {
  Email: 'blue',
  VPN: 'geekblue',
  SPOS: 'purple',
  'Active Directory': 'cyan',
  'ERP / SAP': 'orange',
  Database: 'magenta',
  Ticketing: 'green',
  'GitHub / GitLab': 'volcano',
  Lainnya: 'default',
}

function EmployeesTab() {
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form] = Form.useForm()

  const { data: employees = [], isLoading } = useEmployees(search)
  const createMutation = useCreateEmployee()
  const updateMutation = useUpdateEmployee()
  const deleteMutation = useDeleteEmployee()

  const openAdd = () => {
    setEditing(null)
    form.resetFields()
    form.setFieldsValue({
      is_active: true,
      accounts: [
        { account_type: 'VPN', account_name: '', is_active: true },
      ],
    })
    setModalOpen(true)
  }

  const openEdit = (record: any) => {
    setEditing(record)
    let initialAccounts = record.accounts || []
    if (!initialAccounts || initialAccounts.length === 0) {
      initialAccounts = []
      if (record.vpn_account) {
        initialAccounts.push({ account_type: 'VPN', account_name: record.vpn_account, is_active: true })
      }
      if (record.spos_account) {
        initialAccounts.push({ account_type: 'SPOS', account_name: record.spos_account, is_active: true })
      }
    }

    form.setFieldsValue({
      ...record,
      is_active: record.is_active ?? true,
      accounts: initialAccounts,
    })
    setModalOpen(true)
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, ...values })
        message.success('Data karyawan & akun berhasil diperbarui')
      } else {
        await createMutation.mutateAsync(values)
        message.success('Karyawan baru berhasil ditambahkan')
      }
      setModalOpen(false)
    } catch (err: any) {
      if (err?.errorFields) return
      message.error(err?.response?.data?.message || 'Gagal menyimpan data karyawan')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id)
      message.success('Data karyawan berhasil dihapus')
    } catch (err: any) {
      message.error('Gagal menghapus karyawan')
    }
  }

  const columns = [
    {
      title: 'NIP',
      dataIndex: 'nip',
      key: 'nip',
      width: 120,
      render: (v: string) => v || <Text type="secondary">-</Text>,
    },
    {
      title: 'Nama Karyawan',
      dataIndex: 'name',
      key: 'name',
      render: (v: string, r: any) => (
        <div>
          <Text strong>{v}</Text>
          {r.job_position && (
            <div style={{ fontSize: 12, color: '#8c8c8c' }}>{r.job_position}</div>
          )}
        </div>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (v: string) => v ? <Text copyable={{ text: v }}>{v}</Text> : <Text type="secondary">-</Text>,
    },
    {
      title: 'Daftar Akun Karyawan',
      key: 'accounts',
      render: (_: any, record: any) => {
        const accountsList: Array<{ account_type: string; account_name: string; is_active?: boolean }> = []
        
        if (Array.isArray(record.accounts) && record.accounts.length > 0) {
          record.accounts.forEach((a: any) => {
            if (a.account_name) accountsList.push(a)
          })
        } else {
          if (record.vpn_account) accountsList.push({ account_type: 'VPN', account_name: record.vpn_account, is_active: true })
          if (record.spos_account) accountsList.push({ account_type: 'SPOS', account_name: record.spos_account, is_active: true })
        }

        if (accountsList.length === 0) {
          return <Text type="secondary" style={{ fontSize: 12 }}>Belum ada akun</Text>
        }

        return (
          <Space wrap size={[4, 6]}>
            {accountsList.map((acc, idx) => (
              <Tag
                key={idx}
                color={ACCOUNT_TYPE_COLORS[acc.account_type] || 'default'}
                style={{ opacity: acc.is_active === false ? 0.6 : 1 }}
              >
                <strong>{acc.account_type}:</strong> {acc.account_name}
                {acc.is_active === false && <span style={{ color: '#ff4d4f', marginLeft: 4 }}>(Off)</span>}
              </Tag>
            ))}
          </Space>
        )
      },
    },
    {
      title: 'Status',
      dataIndex: 'is_active',
      key: 'is_active',
      width: 100,
      render: (active: boolean) => (
        <Tag color={active !== false ? 'success' : 'default'}>
          {active !== false ? '● Aktif' : '○ Nonaktif'}
        </Tag>
      ),
    },
    {
      title: 'Aksi',
      key: 'actions',
      width: 100,
      align: 'center' as const,
      render: (_: any, record: any) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined style={{ color: '#1890ff' }} />}
            size="small"
            onClick={() => openEdit(record)}
          />
          <Popconfirm
            title="Hapus Karyawan"
            description={`Yakin ingin menghapus ${record.name}?`}
            onConfirm={() => handleDelete(record.id)}
            okText="Ya, Hapus"
            cancelText="Batal"
          >
            <Button type="text" danger icon={<DeleteOutlined />} size="small" />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <Input
          placeholder="Cari nama, NIP, email, akun..."
          prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
          allowClear
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 320 }}
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
          Tambah Karyawan & Akun
        </Button>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={employees}
        loading={isLoading}
        pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t) => `Total ${t} karyawan` }}
      />

      <Modal
        title={editing ? 'Edit Data Karyawan & Akun' : 'Tambah Data Karyawan & Akun Baru'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        okText="Simpan Data"
        cancelText="Batal"
        width={680}
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="name" label="Nama Lengkap" rules={[{ required: true, message: 'Nama wajib diisi' }]}>
              <Input placeholder="Contoh: Budi Santoso" />
            </Form.Item>
            <Form.Item name="nip" label="NIP / ID Karyawan">
              <Input placeholder="Contoh: 198501012010121001" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item name="email" label="Email Perusahaan Utama">
              <Input placeholder="Contoh: budi@dahana.id" />
            </Form.Item>
            <Form.Item name="job_position" label="Jabatan">
              <Input placeholder="Contoh: Staff Pengembangan Aplikasi" />
            </Form.Item>
          </div>

          <Form.Item name="is_active" label="Status Karyawan" valuePropName="checked" style={{ marginBottom: 12 }}>
            <Switch checkedChildren="Karyawan Aktif" unCheckedChildren="Nonaktif" defaultChecked />
          </Form.Item>

          {/* Dynamic Accounts Section */}
          <div style={{ marginTop: 12, marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text strong style={{ fontSize: 13 }}>
              <KeyOutlined style={{ marginRight: 6, color: '#1890ff' }} />
              Daftar Akun yang Dimiliki (VPN, SPOS, SAP, dll.)
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Dapat ditambah 1 per 1 secara fleksibel
            </Text>
          </div>

          <Form.List name="accounts">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Card
                    key={key}
                    size="small"
                    style={{
                      marginBottom: 10,
                      backgroundColor: '#f9f9f9',
                      borderRadius: 8,
                      borderColor: '#e8e8e8',
                    }}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr 80px 32px', gap: '0 12px', alignItems: 'center' }}>
                      <Form.Item
                        {...restField}
                        name={[name, 'account_type']}
                        label="Tipe Akun"
                        style={{ marginBottom: 0 }}
                        rules={[{ required: true, message: 'Tipe akun wajib diisi' }]}
                      >
                        <AutoComplete
                          placeholder="Pilih / ketik tipe..."
                          options={PRESET_ACCOUNT_TYPES.map(t => ({ label: t, value: t }))}
                          filterOption={(inputValue, option) =>
                            (option?.value?.toString() || '').toUpperCase().includes(inputValue.toUpperCase())
                          }
                        />
                      </Form.Item>

                      <Form.Item
                        {...restField}
                        name={[name, 'account_name']}
                        label="Username / ID Akun"
                        style={{ marginBottom: 0 }}
                        rules={[{ required: true, message: 'Wajib diisi' }]}
                      >
                        <Input placeholder="Contoh: username_vpn / user@domain.com" />
                      </Form.Item>

                      <Form.Item
                        {...restField}
                        name={[name, 'is_active']}
                        label="Status"
                        valuePropName="checked"
                        initialValue={true}
                        style={{ marginBottom: 0 }}
                      >
                        <Switch checkedChildren="On" unCheckedChildren="Off" size="small" defaultChecked />
                      </Form.Item>

                      <div style={{ paddingTop: 22, textAlign: 'center' }}>
                        <Button
                          type="text"
                          danger
                          icon={<MinusCircleOutlined style={{ fontSize: 18 }} />}
                          onClick={() => remove(name)}
                        />
                      </div>
                    </div>
                  </Card>
                ))}

                <Button
                  type="dashed"
                  onClick={() => add({ account_type: 'VPN', account_name: '', is_active: true })}
                  block
                  icon={<PlusOutlined />}
                  style={{ marginTop: 4, marginBottom: 8 }}
                >
                  + Tambah Akun Baru (1 per 1 Bebas)
                </Button>
              </>
            )}
          </Form.List>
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
      <Card
        styles={{ body: { padding: '16px 20px' } }}
        style={{ borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}
      >
        <Tabs
          defaultActiveKey="sub-classifications"
          items={[
            {
              key: 'sub-classifications',
              label: 'Sub Classifications',
              children: <SubClassificationsTab />,
            },
            {
              key: 'employees',
              label: 'Data Karyawan & Akun',
              children: <EmployeesTab />,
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
