import { useState } from 'react'
import { Table, Button, Modal, Form, Select, message, Tag, Input } from 'antd'
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons'
import { useAssetLicenses } from '@/api/useAssetLicenses'
import { useLicenseAssets } from '@/api/useLicenseAssets'
import dayjs from 'dayjs'

interface LicenseTabProps {
  assetType: 'notebook-assets' | 'physical-assets' | 'server-assets' | 'software-app-assets'
  assetId: number
}

export default function LicenseTab({ assetType, assetId }: LicenseTabProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [form] = Form.useForm()

  const { getLicenses, storeLicense, deleteLicense } = useAssetLicenses(assetType, assetId)
  const { data: licenseAssetsData, isLoading: isLoadingLicenses } = useLicenseAssets({ page: 1, per_page: 100 })

  const licenses = getLicenses.data || []
  const masterLicenses = licenseAssetsData?.data || []

  const handleOpen = () => {
    form.resetFields()
    setModalOpen(true)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      await storeLicense.mutateAsync(values)
      message.success('Lisensi berhasil dialokasikan')
      setModalOpen(false)
    } catch (error: any) {
      if (error?.response?.data?.message) {
        message.error(error.response.data.message)
      }
    }
  }

  const handleDelete = (id: number) => {
    Modal.confirm({
      title: 'Hapus Alokasi',
      content: 'Yakin ingin menghapus lisensi dari perangkat ini?',
      okText: 'Hapus',
      okType: 'danger',
      cancelText: 'Batal',
      onOk: async () => {
        try {
          await deleteLicense.mutateAsync(id)
          message.success('Lisensi berhasil dihapus dari perangkat')
        } catch {
          message.error('Gagal menghapus lisensi')
        }
      },
    })
  }

  const columns = [
    {
      title: 'Software',
      dataIndex: ['license', 'software_name'],
    },
    {
      title: 'Tipe',
      dataIndex: ['license', 'license_type'],
    },
    {
      title: 'Tgl Alokasi',
      dataIndex: 'assigned_date',
      render: (d: string) => d ? dayjs(d).format('DD MMM YYYY') : '-',
    },
    {
      title: 'Keterangan',
      dataIndex: 'notes',
      render: (t: string) => t || '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      render: (s: string) => <Tag color={s === 'Active' ? 'green' : 'red'}>{s}</Tag>,
    },
    {
      title: 'Aksi',
      align: 'center' as const,
      render: (_: any, record: any) => (
        <Button 
          type="text" 
          danger 
          icon={<DeleteOutlined />} 
          onClick={() => handleDelete(record.id)} 
        />
      ),
    },
  ]

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h4 style={{ margin: 0 }}>Daftar Lisensi Terinstal</h4>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleOpen}>
          Alokasikan Lisensi
        </Button>
      </div>

      <Table 
        size="small" 
        columns={columns} 
        dataSource={licenses} 
        rowKey="id" 
        loading={getLicenses.isLoading} 
        pagination={false} 
      />

      <Modal
        title="Alokasikan Lisensi ke Perangkat"
        open={modalOpen}
        onOk={handleSubmit}
        onCancel={() => setModalOpen(false)}
        confirmLoading={storeLicense.isPending}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="license_asset_id"
            label="Pilih Lisensi"
            rules={[{ required: true, message: 'Silakan pilih lisensi' }]}
          >
            <Select 
              showSearch
              placeholder="Cari lisensi..."
              loading={isLoadingLicenses}
              optionFilterProp="children"
            >
              {masterLicenses.map((lic) => (
                <Select.Option 
                  key={lic.id} 
                  value={lic.id}
                  disabled={lic.available_seats === 0}
                >
                  {lic.software_name} - Sisa: {lic.available_seats} dari {lic.seat_count}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="notes" label="Keterangan">
            <Input.TextArea placeholder="Tambahkan catatan (opsional)" rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
