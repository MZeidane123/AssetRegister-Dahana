import { useState } from 'react'
import {
  Table,
  Button,
  Modal,
  Form,
  Select,
  Input,
  message,
  Space,
  Tag,
  Typography,
  Empty,
  Divider,
  AutoComplete,
  Badge,
  Switch,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  SafetyCertificateOutlined,
  CheckCircleOutlined,
  StopOutlined,
  ImportOutlined,
} from '@ant-design/icons'
import { useWhitelistAccounts } from '@/api/useWhitelistAccounts'
import { useEmployees, type EmployeeData } from '@/api/useEmployees'
import type { WhitelistAccount } from '@/types'
import dayjs from 'dayjs'

const { Text } = Typography

interface WhitelistTabProps {
  assetType: 'notebook-assets' | 'physical-assets' | 'server-assets' | 'software-app-assets'
  assetId: number
}

const ACCOUNT_TYPES = [
  'Email',
  'VPN',
  'SPOS',
  'Active Directory',
  'ERP / SAP',
  'Ticketing',
  'Database',
  'GitHub / GitLab',
  'Lainnya',
]

const ACCOUNT_TYPE_COLORS: Record<string, string> = {
  Email: 'blue',
  VPN: 'geekblue',
  SPOS: 'purple',
  'Active Directory': 'cyan',
  'ERP / SAP': 'orange',
  Ticketing: 'green',
  Database: 'magenta',
  'GitHub / GitLab': 'volcano',
  Lainnya: 'default',
}

// --- Tambah dari Master Data Modal ---
interface AddFromMasterModalProps {
  open: boolean
  onClose: () => void
  onAdd: (type: string, name: string, notes?: string) => Promise<void>
  adding: boolean
}

function AddFromMasterModal({ open, onClose, onAdd, adding }: AddFromMasterModalProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedEmp, setSelectedEmp] = useState<EmployeeData | null>(null)
  const [addingIdx, setAddingIdx] = useState<number | null>(null)
  const [customNotes, setCustomNotes] = useState<Record<number, string>>({})
  const [customForm] = Form.useForm()
  const [showCustom, setShowCustom] = useState(false)

  const { data: employees = [], isLoading: loadingEmployees } = useEmployees(searchTerm)

  const getEmpAccounts = (emp: EmployeeData) => {
    const list: Array<{ type: string; name: string; is_active?: boolean }> = []

    if (Array.isArray(emp.accounts) && emp.accounts.length > 0) {
      emp.accounts.forEach((a) => {
        if (a.account_name) list.push({ type: a.account_type, name: a.account_name, is_active: a.is_active })
      })
    }

    if (emp.email && !list.some((l) => l.name === emp.email)) {
      list.unshift({ type: 'Email', name: emp.email, is_active: emp.is_active })
    }
    if (emp.vpn_account && !list.some((l) => l.name === emp.vpn_account)) {
      list.push({ type: 'VPN', name: emp.vpn_account, is_active: emp.is_active })
    }
    if (emp.spos_account && !list.some((l) => l.name === emp.spos_account)) {
      list.push({ type: 'SPOS', name: emp.spos_account, is_active: emp.is_active })
    }

    return list
  }

  const handleAdd = async (idx: number, type: string, name: string) => {
    setAddingIdx(idx)
    try {
      await onAdd(type, name, customNotes[idx])
    } finally {
      setAddingIdx(null)
    }
  }

  const handleAddCustom = async () => {
    try {
      const vals = await customForm.validateFields()
      await onAdd(vals.account_type, vals.account_name, vals.notes)
      customForm.resetFields()
      setShowCustom(false)
    } catch (_) { /* form validation */ }
  }

  const handleClose = () => {
    setSelectedEmp(null)
    setSearchTerm('')
    setCustomNotes({})
    setShowCustom(false)
    customForm.resetFields()
    onClose()
  }

  const empAccounts = selectedEmp ? getEmpAccounts(selectedEmp) : []

  return (
    <Modal
      title={
        <Space>
          <SafetyCertificateOutlined style={{ color: '#52c41a' }} />
          <span>Tambah Akun Whitelist dari Master Data</span>
        </Space>
      }
      open={open}
      onCancel={handleClose}
      footer={[
        <Button key="close" onClick={handleClose}>Tutup</Button>,
      ]}
      destroyOnClose
      width={640}
    >
      {/* Step 1: Pilih karyawan */}
      <div style={{ marginBottom: 12 }}>
        <Text strong style={{ fontSize: 13, color: '#389e0d' }}>
          <UserOutlined style={{ marginRight: 6 }} />
          Cari & Pilih Karyawan
        </Text>
        <Select
          showSearch
          allowClear
          placeholder="Ketik nama karyawan atau NIP..."
          loading={loadingEmployees}
          onSearch={(v) => setSearchTerm(v)}
          onSelect={(val: number) => {
            const emp = (employees || []).find((e) => e.id === val)
            if (emp) {
              setSelectedEmp(emp)
              setCustomNotes({})
            }
          }}
          onClear={() => setSelectedEmp(null)}
          filterOption={false}
          notFoundContent={loadingEmployees ? 'Mencari...' : 'Karyawan tidak ditemukan'}
          style={{ width: '100%', marginTop: 8 }}
          options={(employees || []).map((emp) => ({
            label: (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>
                  <strong>{emp.name}</strong>
                  {emp.job_position && (
                    <Text type="secondary" style={{ fontSize: 12, marginLeft: 6 }}>
                      — {emp.job_position}
                    </Text>
                  )}
                </span>
                <Space>
                  {emp.nip && (
                    <Tag color="blue" style={{ fontSize: 11, margin: 0 }}>
                      {emp.nip}
                    </Tag>
                  )}
                  <Tag
                    color={emp.is_active !== false ? 'success' : 'default'}
                    icon={emp.is_active !== false ? <CheckCircleOutlined /> : <StopOutlined />}
                    style={{ fontSize: 11, margin: 0 }}
                  >
                    {emp.is_active !== false ? 'Aktif' : 'Nonaktif'}
                  </Tag>
                </Space>
              </div>
            ),
            value: emp.id,
          }))}
        />
      </div>

      {/* Step 2: Tampilkan semua akun karyawan dalam tabel */}
      {selectedEmp && (
        <>
          <div
            style={{
              background: '#f6ffed',
              border: '1px solid #b7eb8f',
              borderRadius: 8,
              padding: '10px 14px',
              marginBottom: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <UserOutlined style={{ color: '#52c41a' }} />
            <div>
              <Text strong>{selectedEmp.name}</Text>
              {selectedEmp.job_position && (
                <Text type="secondary" style={{ fontSize: 12, marginLeft: 6 }}>
                  {selectedEmp.job_position}
                </Text>
              )}
            </div>
            <div style={{ marginLeft: 'auto' }}>
              <Tag
                color={selectedEmp.is_active !== false ? 'success' : 'default'}
                icon={selectedEmp.is_active !== false ? <CheckCircleOutlined /> : <StopOutlined />}
              >
                {selectedEmp.is_active !== false ? 'Karyawan Aktif' : 'Nonaktif'}
              </Tag>
            </div>
          </div>

          {empAccounts.length > 0 ? (
            <>
              <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>
                Semua Akun yang Dimiliki — pilih yang ingin di-whitelist:
              </Text>
              <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, overflow: 'hidden' }}>
                {empAccounts.map((acc, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'auto 1fr auto',
                      alignItems: 'center',
                      gap: 12,
                      padding: '10px 14px',
                      borderBottom: idx < empAccounts.length - 1 ? '1px solid #f0f0f0' : 'none',
                      background: idx % 2 === 0 ? '#fff' : '#fafafa',
                    }}
                  >
                    {/* Tipe */}
                    <Tag
                      color={ACCOUNT_TYPE_COLORS[acc.type] || 'default'}
                      style={{ minWidth: 80, textAlign: 'center', fontWeight: 600, margin: 0 }}
                    >
                      {acc.type}
                    </Tag>

                    {/* Nama Akun */}
                    <div>
                      <Text strong copyable={{ text: acc.name }} style={{ fontSize: 13 }}>
                        {acc.name}
                      </Text>
                      {acc.is_active === false && (
                        <Badge
                          color="red"
                          text={<Text type="danger" style={{ fontSize: 11 }}>Akun Nonaktif</Text>}
                          style={{ marginLeft: 8 }}
                        />
                      )}
                      <div style={{ marginTop: 4 }}>
                        <Input
                          size="small"
                          placeholder="Catatan akses (opsional)..."
                          value={customNotes[idx] || ''}
                          onChange={(e) => setCustomNotes((prev) => ({ ...prev, [idx]: e.target.value }))}
                          style={{ maxWidth: 260, fontSize: 12 }}
                        />
                      </div>
                    </div>

                    {/* Tombol Tambah */}
                    <Button
                      type="primary"
                      size="small"
                      icon={<ImportOutlined />}
                      loading={addingIdx === idx && adding}
                      onClick={() => handleAdd(idx, acc.type, acc.name)}
                      style={{ minWidth: 80 }}
                    >
                      Tambah
                    </Button>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <Text type="secondary">
                  Karyawan ini belum memiliki akun yang terdaftar di master data.
                  <br />Tambahkan akun terlebih dahulu di menu Master Data → Karyawan & Akun.
                </Text>
              }
            />
          )}

          <Divider style={{ margin: '12px 0' }}>atau tambah akun kustom</Divider>
        </>
      )}

      {/* Custom Account (manual entry) */}
      {(selectedEmp || showCustom) && (
        <div>
          {!selectedEmp && !showCustom && (
            <Button type="dashed" block onClick={() => setShowCustom(true)}>
              + Tambah Akun Manual (bukan dari master data)
            </Button>
          )}
          {(selectedEmp || showCustom) && (
            <Form form={customForm} layout="vertical" size="small">
              <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '0 12px' }}>
                <Form.Item
                  name="account_type"
                  label="Tipe Akun"
                  rules={[{ required: true, message: 'Wajib diisi' }]}
                >
                  <AutoComplete
                    placeholder="Tipe akun..."
                    options={ACCOUNT_TYPES.map((t) => ({ label: t, value: t }))}
                    filterOption={(input, opt) =>
                      (opt?.value?.toString() || '').toUpperCase().includes(input.toUpperCase())
                    }
                  />
                </Form.Item>
                <Form.Item
                  name="account_name"
                  label="Nama Akun / ID Akses"
                  rules={[{ required: true, message: 'Wajib diisi' }]}
                >
                  <Input placeholder="Masukkan nama akun atau ID..." />
                </Form.Item>
              </div>
              <Form.Item name="notes" label="Catatan" style={{ marginBottom: 4 }}>
                <Input placeholder="Catatan hak akses (opsional)" />
              </Form.Item>
              <Button
                type="primary"
                onClick={handleAddCustom}
                loading={adding && addingIdx === null}
                icon={<PlusOutlined />}
                style={{ marginTop: 4 }}
              >
                Tambah Akun Manual ke Whitelist
              </Button>
            </Form>
          )}
        </div>
      )}

      {!selectedEmp && !showCustom && (
        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <Button type="link" onClick={() => setShowCustom(true)}>
            Tambah akun manual tanpa memilih karyawan
          </Button>
        </div>
      )}
    </Modal>
  )
}

// --- Main WhitelistTab ---
export default function WhitelistTab({ assetType, assetId }: WhitelistTabProps) {
  const [masterModalOpen, setMasterModalOpen] = useState(false)
  const [editModal, setEditModal] = useState<{ open: boolean; record: WhitelistAccount | null }>({
    open: false,
    record: null,
  })
  const [form] = Form.useForm()
  const [adding, setAdding] = useState(false)

  const { getAccounts, storeAccount, updateAccount, deleteAccount } = useWhitelistAccounts(assetType, assetId)
  const accounts = getAccounts.data || []

  const handleAddAccount = async (type: string, name: string, notes?: string) => {
    setAdding(true)
    try {
      await storeAccount.mutateAsync({ account_type: type, account_name: name, notes })
      message.success(`Akun ${type}: ${name} berhasil ditambahkan ke whitelist`)
    } catch (err: any) {
      message.error(err?.response?.data?.message || 'Gagal menambahkan akun')
      throw err
    } finally {
      setAdding(false)
    }
  }

  const handleEditOpen = (record: WhitelistAccount) => {
    setEditModal({ open: true, record })
    form.setFieldsValue({
      account_type: record.account_type,
      account_name: record.account_name,
      notes: record.notes,
      is_active: record.is_active !== false,
    })
  }

  const handleEditSave = async () => {
    try {
      const values = await form.validateFields()
      await updateAccount.mutateAsync({ id: editModal.record!.id, data: values })
      message.success('Akun whitelist berhasil diperbarui')
      setEditModal({ open: false, record: null })
    } catch (error: any) {
      if (error?.errorFields) return
      message.error(error?.response?.data?.message || 'Gagal memperbarui akun')
    }
  }

  const handleDelete = (id: number) => {
    Modal.confirm({
      title: 'Hapus Akun Whitelist',
      content: 'Yakin ingin menghapus akun ini dari daftar whitelist?',
      okText: 'Hapus',
      okType: 'danger',
      cancelText: 'Batal',
      onOk: async () => {
        try {
          await deleteAccount.mutateAsync(id)
          message.success('Akun berhasil dihapus dari whitelist')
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
      width: 140,
      render: (type: string) => (
        <Tag color={ACCOUNT_TYPE_COLORS[type] || 'default'} style={{ fontWeight: 600 }}>
          {type}
        </Tag>
      ),
    },
    {
      title: 'Nama Akun / ID Akses',
      dataIndex: 'account_name',
      key: 'account_name',
      render: (name: string) => (
        <Text strong copyable={{ text: name }}>
          {name}
        </Text>
      ),
    },
    {
      title: 'Catatan',
      dataIndex: 'notes',
      key: 'notes',
      render: (t: string) => t || <Text type="secondary">-</Text>,
    },
    {
      title: 'Status',
      dataIndex: 'is_active',
      key: 'is_active',
      width: 100,
      align: 'center' as const,
      render: (val: boolean) => (
        <Tag
          color={val !== false ? 'success' : 'error'}
          icon={val !== false ? <CheckCircleOutlined /> : <StopOutlined />}
          style={{ fontWeight: 600 }}
        >
          {val !== false ? 'Aktif' : 'Nonaktif'}
        </Tag>
      ),
    },
    {
      title: 'Ditambahkan',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 130,
      render: (d: string) => dayjs(d).format('DD MMM YYYY'),
    },
    {
      title: 'Aksi',
      key: 'action',
      width: 90,
      align: 'center' as const,
      render: (_: any, record: WhitelistAccount) => (
        <Space>
          <Button
            type="text"
            icon={<EditOutlined style={{ color: '#1890ff' }} />}
            onClick={() => handleEditOpen(record)}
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <Text strong style={{ fontSize: 14 }}>
            <SafetyCertificateOutlined style={{ marginRight: 6, color: '#52c41a' }} />
            Daftar Akun Whitelist (Authorized Users)
          </Text>
          <div style={{ fontSize: 12, color: '#8c8c8c' }}>
            {accounts.length > 0
              ? `${accounts.length} akun terdaftar memiliki akses ke aset ini`
              : 'Belum ada akun yang di-whitelist pada aset ini'}
          </div>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setMasterModalOpen(true)}>
          Tambah dari Master Data
        </Button>
      </div>

      <Table
        dataSource={accounts}
        columns={columns}
        rowKey="id"
        size="small"
        loading={getAccounts.isLoading}
        pagination={{ pageSize: 10 }}
        locale={{ emptyText: <Empty description="Belum ada akun yang di-whitelist pada aset ini" /> }}
      />

      {/* Modal: Tambah dari Master Data */}
      <AddFromMasterModal
        open={masterModalOpen}
        onClose={() => setMasterModalOpen(false)}
        onAdd={handleAddAccount}
        adding={adding}
      />

      {/* Modal: Edit Akun */}
      <Modal
        title={
          <Space>
            <EditOutlined style={{ color: '#1890ff' }} />
            <span>Edit Akun Whitelist</span>
          </Space>
        }
        open={editModal.open}
        onOk={handleEditSave}
        onCancel={() => setEditModal({ open: false, record: null })}
        confirmLoading={updateAccount.isPending}
        okText="Simpan Perubahan"
        cancelText="Batal"
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
            <Form.Item
              name="account_type"
              label="Tipe Akun"
              rules={[{ required: true, message: 'Tipe akun wajib diisi' }]}
            >
              <AutoComplete
                placeholder="Tipe akun..."
                options={ACCOUNT_TYPES.map((type) => ({ label: type, value: type }))}
                filterOption={(inputValue, option) =>
                  (option?.value?.toString() || '').toUpperCase().includes(inputValue.toUpperCase())
                }
              />
            </Form.Item>
            <Form.Item
              name="account_name"
              label="Nama Akun / ID Akses"
              rules={[{ required: true, message: 'Nama akun wajib diisi' }]}
            >
              <Input placeholder="Contoh: user@dahana.id" />
            </Form.Item>
          </div>
          <Form.Item name="notes" label="Catatan / Hak Akses">
            <Input.TextArea rows={2} placeholder="Contoh: Akses operator modul administrasi" />
          </Form.Item>
          <Form.Item
            name="is_active"
            label="Status Akun"
            valuePropName="checked"
            initialValue={true}
          >
            <Switch
              checkedChildren="Aktif"
              unCheckedChildren="Nonaktif"
              style={{ minWidth: 80 }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
