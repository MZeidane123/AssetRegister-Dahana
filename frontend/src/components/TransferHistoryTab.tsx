import React, { useState } from 'react'
import { Table, Button, Modal, Form, Input, DatePicker, message, Select, Switch, Space } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import api from '@/api/client'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'

interface TransferHistory {
  id: number
  from_user_name?: string | null
  from_owner?: string | null
  to_user_name?: string | null
  to_owner?: string | null
  transfer_date: string
  remarks: string | null
}

interface TransferHistoryTabProps {
  assetId: number
  assetType: 'notebook-assets' | 'physical-assets'
  histories: TransferHistory[]
  currentOwner: string | null
  onTransferSuccess?: (updatedAsset: any) => void
}

const TransferHistoryTab: React.FC<TransferHistoryTabProps> = ({
  assetId,
  assetType,
  histories,
  currentOwner,
  onTransferSuccess
}) => {
  const [modalOpen, setModalOpen] = useState(false)
  const [isReturn, setIsReturn] = useState(false)
  const [form] = Form.useForm()
  const queryClient = useQueryClient()

  const { data: employees } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const res = await api.get('/employees')
      return res.data?.data || res.data
    }
  })

  const transferMutation = useMutation({
    mutationFn: async (payload: { to_owner: string; transfer_date: string; remarks?: string; status?: string }) => {
      // Adjust field names based on asset type
      const data = assetType === 'notebook-assets' 
        ? { to_user_name: payload.to_owner, transfer_date: payload.transfer_date, remarks: payload.remarks, status: payload.status }
        : { to_owner: payload.to_owner, transfer_date: payload.transfer_date, remarks: payload.remarks, status: payload.status }
        
      const res = await api.post(`/${assetType}/${assetId}/transfer`, data)
      return res.data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [assetType] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      if (assetType === 'notebook-assets') {
        queryClient.invalidateQueries({ queryKey: ['deviceTypes'] })
      }
      message.success('Riwayat pemindahan berhasil ditambahkan')
      setModalOpen(false)
      form.resetFields()
      setIsReturn(false)
      if (onTransferSuccess) onTransferSuccess(data)
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message || 'Gagal menambahkan riwayat')
    }
  })

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      
      let to_owner = '';
      let status = '';
      
      if (isReturn) {
        to_owner = 'Gudang STI';
        status = 'In Stock';
      } else {
        to_owner = values.to_owner;
        status = 'Active'; 
      }

      await transferMutation.mutateAsync({
        to_owner,
        transfer_date: values.transfer_date.format('YYYY-MM-DD HH:mm:ss'),
        remarks: values.remarks,
        status
      })
    } catch (error) {
      console.error(error)
    }
  }


  const columns = [
    { 
      title: 'Tanggal', 
      dataIndex: 'transfer_date', 
      render: (val: string) => dayjs(val).format('DD MMM YYYY HH:mm') 
    },
    { 
      title: 'Dari User', 
      key: 'from_user',
      render: (_: any, record: TransferHistory) => record.from_user_name || record.from_owner || '-' 
    },
    { 
      title: 'Ke User', 
      key: 'to_user',
      render: (_: any, record: TransferHistory) => record.to_user_name || record.to_owner || '-' 
    },
    { 
      title: 'Keterangan', 
      dataIndex: 'remarks' 
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ fontWeight: 600, color: '#555' }}>
          User Saat Ini: <span style={{ color: '#000' }}>{currentOwner || '-'}</span>
        </div>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            Serah Terima (Transfer)
          </Button>
        </Space>
      </div>

      <Table
        dataSource={histories}
        rowKey="id"
        pagination={false}
        size="small"
        columns={columns}
        locale={{ emptyText: 'Belum ada riwayat perpindahan pengguna.' }}
      />

      <Modal
        title="Serah Terima Aset"
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => {
          setModalOpen(false)
          form.resetFields()
          setIsReturn(false)
        }}
        confirmLoading={transferMutation.isPending}
      >
        <Form form={form} layout="vertical">
          <Form.Item label="Kembalikan ke Gudang STI (Return)?">
            <Switch 
              checked={isReturn} 
              onChange={(checked) => {
                setIsReturn(checked);
                // Clear validation if switching to return mode
                if (checked) form.setFieldsValue({ to_owner: undefined });
              }} 
            />
            <span style={{ marginLeft: 10, color: '#888' }}>Aktifkan jika aset ditarik dari Karyawan</span>
          </Form.Item>

          {!isReturn ? (
            <Form.Item
              name="to_owner"
              label="Nama Pengguna Baru"
              rules={[{ required: true, message: 'Harap pilih nama pengguna baru' }]}
            >
              <Select
                showSearch
                placeholder="Cari dan Pilih Karyawan..."
                optionFilterProp="label"
                options={employees?.map((emp: any) => ({
                  label: `${emp.name} - ${emp.departement || emp.divisi || 'Tidak ada departemen'}`,
                  value: emp.name
                }))}
              />
            </Form.Item>
          ) : (
            <div style={{ marginBottom: 24, padding: '10px 15px', backgroundColor: '#fffbe6', border: '1px solid #ffe58f', borderRadius: 6 }}>
              Aset ini akan dikembalikan ke Divisi STI. <br/>
              Status otomatis diubah menjadi <b>In Stock</b> dan User dicatat sebagai <b>Gudang STI</b>.
            </div>
          )}
          
          <Form.Item
            name="transfer_date"
            label="Tanggal Serah Terima"
            rules={[{ required: true, message: 'Harap pilih tanggal' }]}
            initialValue={dayjs()}
          >
            <DatePicker showTime style={{ width: '100%' }} format="DD MMM YYYY HH:mm" />
          </Form.Item>

          <Form.Item name="remarks" label="Keterangan / Kondisi Aset">
            <Input.TextArea rows={3} placeholder="Contoh: Pemindahan karena mutasi, kondisi layar sedikit tergores..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default TransferHistoryTab
