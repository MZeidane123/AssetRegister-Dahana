import { useState } from 'react'
import {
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
import { useUsers, useRoles, useCreateUser, useUpdateUser, useDeleteUser } from '@/api/useUsers'

const { Title } = Typography

interface UserData {
  id: number
  name: string
  email: string
  raw_password?: string | null
  roles: { id: number; name: string }[]
  created_at?: string
}

const ROLE_COLORS: Record<string, string> = {
  Admin: 'red',
  'Admin IT': 'orange',
  'Asset Manager': 'blue',
  'Asset User': 'green',
  Viewer: 'default',
}

export default function UserManagementPage() {
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<UserData | null>(null)
  const [form] = Form.useForm()

  const { data: usersData, isLoading } = useUsers()
  const { data: rolesData } = useRoles()
  const createMutation = useCreateUser()
  const updateMutation = useUpdateUser()
  const deleteMutation = useDeleteUser()

  const users: UserData[] = usersData?.data ?? usersData ?? []
  const roles: { id: number; name: string }[] = rolesData?.data ?? rolesData ?? []

  const openAdd = () => {
    setEditing(null)
    form.resetFields()
    setModalOpen(true)
  }

  const openEdit = (record: UserData) => {
    setEditing(record)
    form.setFieldsValue({
      name: record.name,
      email: record.email,
      role_id: record.roles?.[0]?.id,
    })
    setModalOpen(true)
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()

      if (editing) {
        const payload: any = {
          id: editing.id,
          name: values.name,
          email: values.email,
          role_ids: [values.role_id],
        }
        if (values.password) {
          payload.password = values.password
        }
        await updateMutation.mutateAsync(payload)
        message.success('User berhasil diperbarui')
      } else {
        await createMutation.mutateAsync({
          name: values.name,
          email: values.email,
          password: values.password,
          role_ids: [values.role_id],
        })
        message.success('User berhasil ditambahkan')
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
      message.success('User berhasil dihapus')
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Gagal menghapus user')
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
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Role',
      dataIndex: 'roles',
      key: 'roles',
      render: (roles: { id: number; name: string }[]) =>
        roles.map((role) => (
          <Tag key={role.id} color={ROLE_COLORS[role.name] || 'default'}>
            {role.name}
          </Tag>
        )),
    },
    {
      title: 'Dibuat Pada',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text: string) =>
        text ? new Date(text).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-',
    },
    {
      title: 'Aksi',
      key: 'actions',
      width: 120,
      render: (_: any, record: UserData) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          <Popconfirm
            title="Hapus user ini?"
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
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>
        Manajemen User
      </Title>
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>
            Tambah User
          </Button>
        </div>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={users}
          loading={isLoading}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (t) => `Total ${t} data` }}
        />
      </Card>

      <Modal
        title={editing ? 'Edit User' : 'Tambah User'}
        open={modalOpen}
        onOk={handleSave}
        onCancel={() => setModalOpen(false)}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        okText="Simpan"
        cancelText="Batal"
        destroyOnHidden
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label="Nama"
            rules={[{ required: true, message: 'Nama wajib diisi' }]}
          >
            <Input placeholder="Masukkan nama" />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Email wajib diisi' },
              { type: 'email', message: 'Format email tidak valid' },
            ]}
          >
            <Input placeholder="Masukkan email" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Password"
            rules={
              editing
                ? []
                : [
                    { required: true, message: 'Password wajib diisi' },
                    { min: 6, message: 'Password minimal 6 karakter' },
                  ]
            }
          >
            <Input.Password placeholder={editing ? 'Kosongkan jika tidak diubah' : 'Masukkan password'} />
          </Form.Item>
          <Form.Item
            name="role_id"
            label="Role"
            rules={[{ required: true, message: 'Pilih satu role' }]}
          >
            <Select
              placeholder="Pilih role"
              options={roles.map((r: any) => ({ label: r.name, value: r.id }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
