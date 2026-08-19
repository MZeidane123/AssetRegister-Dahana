import { useState } from 'react'
import { Table, Button, Modal, Form, Select, Input, message, Space, Divider, Typography } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, UserOutlined } from '@ant-design/icons'
import { useWhitelistAccounts } from '@/api/useWhitelistAccounts'
import { useEmployees, type EmployeeData } from '@/api/useEmployees'
import type { WhitelistAccount } from '@/types'
import dayjs from 'dayjs'

const { Option } = Select
const { Text } = Typography

interface WhitelistTabProps {
  assetType: 'notebook-assets' | 'physical-assets' | 'server-assets' | 'software-app-assets'
  assetId: number
}

const ACCOUNT_TYPES = [
  'Email',
  'Ticketing',
  'Sophos',
  'Active Directory',
  'VPN',
  'ERP / SAP',
  'Lainnya',
]

export default function WhitelistTab({ assetType, assetId }: WhitelistTabProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [, setSelectedEmployee] = useState<EmployeeData | null>(null)
  const [form] = Form.useForm()

  const { data: employees, isLoading: loadingEmployees } = useEmployees(searchTerm)

  const handleSelectEmployee = (empId: number) => {
    const emp = (employees || []).find(e => e.id === empId)
    if (!emp) return
    setSelectedEmployee(emp)
    form.setFieldsValue({
      account_type: 'Email',
      account_name: emp.email || emp.name,
    })
  }

  const { getAccounts, storeAccount, updateAccount, deleteAccount } = useWhitelistAccounts(assetType, assetId)
  
  const accounts = getAccounts.data || []

  const handleOpen = (record?: WhitelistAccount) => {
    if (record) {
      setEditingId(record.id)
      form.setFieldsValue({
        account_type: record.account_type,
        account_name: record.account_name,
        notes: record.notes,
      })
    } else {
      setEditingId(null)
      form.resetFields()
      form.setFieldsValue({ account_type: 'Email' })
      setSelectedEmployee(null)
      setSearchTerm('')
    }
    setModalOpen(true)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingId) {
        await updateAccount.mutateAsync({ id: editingId, data: values })
        message.success('Akun berhasil diperbarui')
      } else {
        await storeAccount.mutateAsync(values)
        message.success('Akun berhasil ditambahkan')
      }
      setModalOpen(false)
    } catch (error: any) {
      if (error?.errorFields) return
      message.error(error?.response?.data?.message || 'Gagal menyimpan akun')
    }
  }

  const handleDelete = (id: number) => {
    Modal.confirm({
      title: 'Hapus Akun',
      content: 'Yakin ingin menghapus akun ini dari whitelist?',
      okText: 'Hapus',
      okType: 'danger',
      cancelText: 'Batal',
      onOk: async () => {
        try {
          await deleteAccount.mutateAsync(id)
          message.success('Akun berhasil dihapus')
        } catch {
          message.error('Gagal menghapus akun')
        }
      },
    })
  }

  const columns = [
    {
      title: 'Tipe Akun',
      dataIndex: 'account_type',
      key: 'account_type',
    },
    {
      title: 'Nama Akun / ID',
      dataIndex: 'account_name',
      key: 'account_name',
    },
    {
      title: 'Catatan',
      dataIndex: 'notes',
      key: 'notes',
      render: (t: string) => t || '-',
    },
    {
      title: 'Ditambahkan',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (d: string) => dayjs(d).format('DD MMM YYYY'),
    },
    {
      title: 'Aksi',
      key: 'action',
      width: 100,
      align: 'center' as const,
      render: (_: any, record: WhitelistAccount) => (
        <Space>
          <Button 
            type="text" 
            icon={<EditOutlined style={{ color: '#1890ff' }} />} 
            onClick={() => handleOpen(record)} 
            size="small"
          />
          <Button 
            type="text" 
            danger 
            icon={<DeleteOutlined />} 
            onClick={() => handleDelete(record.id)} 
            size="small"
          />
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpen()}>
          Tambah Akun
        </Button>
      </div>

      <Table
        dataSource={accounts}
        columns={columns}
        rowKey="id"
        size="small"
        loading={getAccounts.isLoading}
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingId ? 'Edit Akun Whitelist' : 'Tambah Akun Whitelist'}
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        confirmLoading={storeAccount.isPending || updateAccount.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          {/* Employee quick-fill picker - only shown when adding new */}
          {!editingId && (
            <>
              <div style={{ marginBottom: 8 }}>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  <UserOutlined style={{ marginRight: 4 }} />
                  Pilih karyawan untuk otomatis mengisi Email
                </Text>
              </div>
              <Select
                showSearch
                allowClear
                placeholder="Cari nama karyawan (opsional)..."
                loading={loadingEmployees}
                onSearch={v => setSearchTerm(v)}
                onSelect={(val: number) => handleSelectEmployee(val)}
                onClear={() => {
                  setSelectedEmployee(null)
                  form.setFieldsValue({ account_type: 'Email', account_name: '' })
                }}
                filterOption={false}
                notFoundContent={loadingEmployees ? 'Mencari...' : 'Karyawan tidak ditemukan'}
                style={{ width: '100%', marginBottom: 4 }}
                options={(employees || []).map(emp => ({
                  label: (
                    <span>
                      <strong>{emp.name}</strong>
                      {emp.email ? <Text type="secondary" style={{ fontSize: 12, marginLeft: 6 }}>{emp.email}</Text> : null}
                    </span>
                  ),
                  value: emp.id,
                }))}
              />
              <Divider style={{ margin: '12px 0' }} />
            </>
          )}

          <Form.Item
            name="account_type"
            label="Tipe Akun"
            rules={[{ required: true, message: 'Tipe akun wajib diisi' }]}
          >
            <Select showSearch>
              {ACCOUNT_TYPES.map(type => (
                <Option key={type} value={type}>{type}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="account_name"
            label="Nama Akun / User ID"
            rules={[{ required: true, message: 'Nama akun wajib diisi' }]}
          >
            <Input placeholder="Contoh: user@domain.com" />
          </Form.Item>

          <Form.Item name="notes" label="Catatan">
            <Input.TextArea rows={3} placeholder="Tambahkan catatan jika perlu" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
