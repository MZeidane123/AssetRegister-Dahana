import { useState } from 'react'
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  message,
  Space,
  Tag,
  Typography,
  Empty,
  Popconfirm,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CodeOutlined,
} from '@ant-design/icons'
import {
  useTechStacks,
  useCreateTechStack,
  useUpdateTechStack,
  useDeleteTechStack,
} from '@/api/useSoftwareAppAssets'
import type { SoftwareTechStack } from '@/types'

const { Text } = Typography

interface TechStackTabProps {
  softwareId: number
}

const CATEGORY_OPTIONS = [
  'Database',
  'Backend',
  'Frontend',
  'Framework',
  'OS / Infrastruktur',
  'Tools & Utility',
  'Security',
  'Lainnya',
]

export default function TechStackTab({ softwareId }: TechStackTabProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form] = Form.useForm()

  const { data: techStacks = [], isLoading } = useTechStacks(softwareId)
  const createMutation = useCreateTechStack()
  const updateMutation = useUpdateTechStack()
  const deleteMutation = useDeleteTechStack()

  const handleAdd = () => {
    setEditingId(null)
    form.resetFields()
    setModalOpen(true)
  }

  const handleEdit = (record: SoftwareTechStack) => {
    setEditingId(record.id)
    form.setFieldsValue({
      category_type: record.category_type,
      tech_name: record.tech_name,
      version: record.version,
      notes: record.notes,
    })
    setModalOpen(true)
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      if (editingId) {
        await updateMutation.mutateAsync({ softwareId, techId: editingId, ...values })
        message.success('Tech stack berhasil diperbarui dan perubahan otomatis dicatat')
      } else {
        await createMutation.mutateAsync({ softwareId, ...values })
        message.success('Tech stack berhasil ditambahkan')
      }
      setModalOpen(false)
    } catch (err: any) {
      if (err?.errorFields) return
      message.error(err?.response?.data?.message || 'Gagal menyimpan tech stack')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync({ softwareId, techId: id })
      message.success('Tech stack dihapus dan perubahan otomatis dicatat ke log')
    } catch (err: any) {
      message.error('Gagal menghapus tech stack')
    }
  }

  const columns = [
    {
      title: 'Kategori',
      dataIndex: 'category_type',
      key: 'category_type',
      width: 160,
      render: (val: string) => (
        <Tag style={{ fontWeight: 500 }}>
          {val}
        </Tag>
      ),
    },
    {
      title: 'Teknologi / Framework',
      dataIndex: 'tech_name',
      key: 'tech_name',
      render: (val: string) => <Text strong>{val}</Text>,
    },
    {
      title: 'Versi',
      dataIndex: 'version',
      key: 'version',
      width: 120,
      render: (val: string) =>
        val ? (
          <Tag style={{ fontFamily: 'monospace' }}>
            {val}
          </Tag>
        ) : (
          <Text type="secondary">-</Text>
        ),
    },
    {
      title: 'Catatan',
      dataIndex: 'notes',
      key: 'notes',
      render: (val: string) => val || <Text type="secondary">-</Text>,
    },
    {
      title: 'Aksi',
      key: 'action',
      width: 90,
      align: 'center' as const,
      render: (_: any, record: SoftwareTechStack) => (
        <Space>
          <Button
            type="text"
            size="small"
            icon={<EditOutlined style={{ color: '#1890ff' }} />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Hapus Tech Stack"
            description="Tech stack ini akan dihapus dan perubahan otomatis dicatat ke log riwayat."
            onConfirm={() => handleDelete(record.id)}
            okText="Ya, Hapus"
            cancelText="Batal"
            okButtonProps={{ danger: true }}
          >
            <Button
              type="text"
              size="small"
              danger
              icon={<DeleteOutlined />}
              loading={deleteMutation.isPending}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <Text strong style={{ fontSize: 14 }}>
            <CodeOutlined style={{ marginRight: 6, color: '#1890ff' }} />
            Tech Stack Saat Ini
          </Text>
          <div style={{ fontSize: 12, color: '#8c8c8c' }}>
            {techStacks.length > 0
              ? `${techStacks.length} teknologi terdaftar pada software ini`
              : 'Belum ada tech stack yang didaftarkan — setiap perubahan akan otomatis tercatat di log riwayat'}
          </div>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          Tambah Tech Stack
        </Button>
      </div>

      <Table
        dataSource={techStacks}
        columns={columns}
        rowKey="id"
        size="small"
        loading={isLoading}
        pagination={false}
        locale={{
          emptyText: (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="Belum ada tech stack yang didaftarkan"
            />
          ),
        }}
      />

      <Modal
        title={
          <Space>
            <CodeOutlined style={{ color: '#1890ff' }} />
            <span>{editingId ? 'Edit Tech Stack' : 'Tambah Tech Stack'}</span>
          </Space>
        }
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        okText={editingId ? 'Simpan Perubahan' : 'Tambahkan'}
        cancelText="Batal"
        destroyOnClose
      >
        {editingId && (
          <div
            style={{
              background: '#fffbe6',
              border: '1px solid #ffe58f',
              borderRadius: 6,
              padding: '8px 12px',
              marginBottom: 12,
              fontSize: 12,
              color: '#875800',
            }}
          >
            ⚠️ Perubahan yang Anda simpan akan <strong>otomatis dicatat</strong> ke Log Riwayat Tech Stack (tidak bisa dihapus).
          </div>
        )}
        <Form form={form} layout="vertical" style={{ marginTop: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item
              name="category_type"
              label="Kategori Teknologi"
              rules={[{ required: true, message: 'Kategori wajib dipilih' }]}
            >
              <Select placeholder="Pilih kategori...">
                {CATEGORY_OPTIONS.map((cat) => (
                  <Select.Option key={cat} value={cat}>
                    {cat}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="tech_name"
              label="Nama Teknologi"
              rules={[{ required: true, message: 'Nama teknologi wajib diisi' }]}
            >
              <Input placeholder="Contoh: PostgreSQL, Laravel, React" />
            </Form.Item>
          </div>
          <Form.Item name="version" label="Versi">
            <Input placeholder="Contoh: 17, 12.x, 18.3 (opsional)" />
          </Form.Item>
          <Form.Item name="notes" label="Catatan">
            <Input.TextArea rows={2} placeholder="Catatan tambahan (opsional)" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
