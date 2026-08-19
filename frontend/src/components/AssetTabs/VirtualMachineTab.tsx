import { useState } from 'react'
import {
  Button,
  Table,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Tag,
  Popconfirm,
  message,
  Space,
  Typography,
} from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import {
  useVirtualMachines,
  useCreateVirtualMachine,
  useUpdateVirtualMachine,
  useDeleteVirtualMachine,
} from '@/api/useVirtualMachines'
import type { VirtualMachine } from '@/types'

interface VirtualMachineTabProps {
  hostAssetId: number
}

const STATUS_COLOR: Record<string, string> = {
  Running: 'green',
  Stopped: 'red',
  Suspended: 'orange',
}

export default function VirtualMachineTab({ hostAssetId }: VirtualMachineTabProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form] = Form.useForm()

  const { data: vms = [], isLoading } = useVirtualMachines(hostAssetId)
  const createMutation = useCreateVirtualMachine(hostAssetId)
  const updateMutation = useUpdateVirtualMachine(hostAssetId)
  const deleteMutation = useDeleteVirtualMachine(hostAssetId)

  const openAdd = () => {
    setEditingId(null)
    form.resetFields()
    form.setFieldsValue({ status: 'Running' })
    setModalOpen(true)
  }

  const openEdit = (vm: VirtualMachine) => {
    setEditingId(vm.id)
    form.setFieldsValue(vm)
    setModalOpen(true)
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, data: values })
        message.success('VM berhasil diperbarui')
      } else {
        await createMutation.mutateAsync(values)
        message.success('VM berhasil ditambahkan')
      }
      setModalOpen(false)
    } catch (err: any) {
      if (err?.errorFields) return
      message.error(err?.response?.data?.message || 'Gagal menyimpan data VM')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync(id)
      message.success('VM berhasil dihapus')
    } catch {
      message.error('Gagal menghapus VM')
    }
  }

  const columns: ColumnsType<VirtualMachine> = [
    {
      title: 'Nama VM',
      dataIndex: 'vm_name',
      key: 'vm_name',
      render: (t) => <Typography.Text strong>{t}</Typography.Text>,
    },
    {
      title: 'CPU (Cores)',
      dataIndex: 'cpu_cores',
      key: 'cpu_cores',
      render: (v) => (v != null ? `${v} Core${v > 1 ? 's' : ''}` : '-'),
    },
    {
      title: 'RAM (GB)',
      dataIndex: 'ram_gb',
      key: 'ram_gb',
      render: (v) => (v != null ? `${v} GB` : '-'),
    },
    {
      title: 'Storage (GB)',
      dataIndex: 'storage_gb',
      key: 'storage_gb',
      render: (v) => (v != null ? `${v} GB` : '-'),
    },
    {
      title: 'Sistem Operasi',
      key: 'os',
      render: (_, r) => [r.operating_system, r.os_version].filter(Boolean).join(' — ') || '-',
    },
    {
      title: 'Fungsi / Kegunaan',
      dataIndex: 'function_description',
      key: 'function_description',
      ellipsis: true,
      render: (t) => t || '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (s: string) => <Tag color={STATUS_COLOR[s] ?? 'default'}>{s}</Tag>,
    },
    {
      title: 'Aksi',
      key: 'actions',
      align: 'center',
      render: (_, record) => (
        <Space>
          <Button type="text" icon={<EditOutlined />} size="small" onClick={() => openEdit(record)} />
          <Popconfirm title="Hapus VM ini?" onConfirm={() => handleDelete(record.id)} okText="Ya" cancelText="Batal">
            <Button type="text" danger icon={<DeleteOutlined />} size="small" />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Typography.Text type="secondary">
          Daftar Virtual Machine (VM) yang berjalan di atas Host Fisik ini.
        </Typography.Text>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
          Tambah VM
        </Button>
      </div>

      <Table
        size="small"
        columns={columns}
        dataSource={vms}
        rowKey="id"
        loading={isLoading}
        pagination={false}
        locale={{ emptyText: 'Belum ada Virtual Machine yang terdaftar pada host ini.' }}
      />

      <Modal
        title={editingId ? 'Edit Virtual Machine' : 'Tambah Virtual Machine Baru'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        okText="Simpan"
        cancelText="Batal"
        width={600}
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="vm_name"
            label="Nama Virtual Machine"
            rules={[{ required: true, message: 'Nama VM wajib diisi' }]}
          >
            <Input placeholder="Contoh: VM-App-Produksi, VM-Database-01" />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            <Form.Item name="cpu_cores" label="Alokasi CPU (Cores)">
              <InputNumber style={{ width: '100%' }} min={1} placeholder="Contoh: 4" />
            </Form.Item>
            <Form.Item name="ram_gb" label="Alokasi RAM (GB)">
              <InputNumber style={{ width: '100%' }} min={0} step={0.5} placeholder="Contoh: 8" />
            </Form.Item>
            <Form.Item name="storage_gb" label="Alokasi Storage (GB)">
              <InputNumber style={{ width: '100%' }} min={0} step={10} placeholder="Contoh: 100" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Form.Item name="operating_system" label="Sistem Operasi">
              <Input placeholder="Contoh: Windows Server / Ubuntu" />
            </Form.Item>
            <Form.Item name="os_version" label="Versi OS">
              <Input placeholder="Contoh: 2019 / 22.04 LTS" />
            </Form.Item>
          </div>

          <Form.Item name="function_description" label="Fungsi / Kegunaan VM">
            <Input.TextArea
              rows={3}
              placeholder="Contoh: Menjalankan aplikasi ERP, database PostgreSQL, atau web server Nginx"
            />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Form.Item name="status" label="Status VM">
              <Select
                options={[
                  { label: 'Running (Aktif Berjalan)', value: 'Running' },
                  { label: 'Stopped (Dimatikan)', value: 'Stopped' },
                  { label: 'Suspended (Dijeda)', value: 'Suspended' },
                ]}
              />
            </Form.Item>
            <Form.Item name="notes" label="Catatan Tambahan">
              <Input placeholder="Catatan opsional" />
            </Form.Item>
          </div>

          <Typography.Title level={5} style={{ marginTop: 16 }}>Aplikasi & Kredensial Server</Typography.Title>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Form.Item name="app_web_type" label="Tipe Web App (Opsional)">
              <Input placeholder="Contoh: Nginx, Apache" />
            </Form.Item>
            <Form.Item name="app_db_type" label="Tipe Database (Opsional)">
              <Input placeholder="Contoh: MySQL, PostgreSQL" />
            </Form.Item>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Form.Item name="admin_user" label="Admin Username">
              <Input placeholder="Username admin server/VM" />
            </Form.Item>
            <Form.Item name="admin_password" label="Admin Password">
              <Input.Password placeholder={editingId ? "Kosongkan jika tidak diubah" : "Password admin"} />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </div>
  )
}
