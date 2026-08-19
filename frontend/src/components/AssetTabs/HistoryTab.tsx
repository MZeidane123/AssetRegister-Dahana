import { useState } from 'react'
import {
  List,
  Button,
  Modal,
  Form,
  Input,
  DatePicker,
  Select,
  message,
  Typography,
  Tag,
  Space,
} from 'antd'
import { PlusOutlined, HistoryOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { useAssetHistories, useCreateAssetHistory } from '../../api/useAssetHistory'

const { Text } = Typography

interface HistoryTabProps {
  assetType: 'notebook' | 'physical' | 'server'
  assetId: number
}

const actionColors: Record<string, string> = {
  'Maintenance Rutin': 'blue',
  'Perbaikan Hardware': 'orange',
  'Perbaikan Software': 'cyan',
  'Penggantian Sparepart': 'purple',
  'Lainnya': 'default',
}

export default function HistoryTab({ assetType, assetId }: HistoryTabProps) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form] = Form.useForm()

  const { data: histories, isLoading } = useAssetHistories(assetType, assetId)
  const createMutation = useCreateAssetHistory()

  const handleOpen = () => {
    form.resetFields()
    form.setFieldsValue({ date: dayjs() })
    setIsModalOpen(true)
  }

  const handleClose = () => {
    setIsModalOpen(false)
    form.resetFields()
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      let finalNotes = values.technician_name ? `Diperbaiki Oleh: ${values.technician_name}` : ''
      if (values.notes) {
        finalNotes += finalNotes ? `\nCatatan Tambahan: ${values.notes}` : `Catatan Tambahan: ${values.notes}`
      }

      await createMutation.mutateAsync({
        asset_type: assetType,
        asset_id: assetId,
        user_id: null,
        action: values.action,
        date: values.date.format('YYYY-MM-DD'),
        condition_before: values.condition_before,
        condition_after: values.condition_after,
        notes: finalNotes || undefined,
      })
      message.success('Riwayat berhasil ditambahkan')
      handleClose()
    } catch (err) {
      console.error(err)
      if (err && typeof err === 'object' && 'errorFields' in err) return
      message.error('Gagal menambahkan riwayat')
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Text strong><HistoryOutlined /> Log Pemeliharaan</Text>
        <Button type="dashed" icon={<PlusOutlined />} onClick={handleOpen}>
          Tambah Log
        </Button>
      </div>

      <List
        loading={isLoading}
        dataSource={histories || []}
        renderItem={(item: any) => (
          <List.Item>
            <List.Item.Meta
              title={
                <Space>
                  <Tag color={actionColors[item.action] || 'default'}>{item.action}</Tag>
                  <Text>{dayjs(item.date).format('DD MMM YYYY')}</Text>
                </Space>
              }
              description={
                <div style={{ marginTop: 8 }}>
                  {item.condition_before && <div><strong>Masalah / Keluhan:</strong> {item.condition_before}</div>}
                  {item.condition_after && <div><strong>Tindakan Penyelesaian:</strong> {item.condition_after}</div>}
                  {item.notes && <div style={{ marginTop: 4, whiteSpace: 'pre-wrap' }}>{item.notes}</div>}
                </div>
              }
            />
          </List.Item>
        )}
      />

      <Modal
        title="Tambah Log Pemeliharaan"
        open={isModalOpen}
        onOk={handleSubmit}
        onCancel={handleClose}
        confirmLoading={createMutation.isPending}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="action" label="Tindakan / Action" rules={[{ required: true, message: 'Wajib diisi' }]}>
            <Select placeholder="Pilih tindakan">
              <Select.Option value="Maintenance Rutin">Maintenance Rutin</Select.Option>
              <Select.Option value="Perbaikan Hardware">Perbaikan Hardware</Select.Option>
              <Select.Option value="Perbaikan Software">Perbaikan Software</Select.Option>
              <Select.Option value="Penggantian Sparepart">Penggantian Sparepart</Select.Option>
              <Select.Option value="Lainnya">Lainnya</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="date" label="Tanggal" rules={[{ required: true, message: 'Wajib diisi' }]}>
            <DatePicker style={{ width: '100%' }} format="DD MMM YYYY" />
          </Form.Item>
          
          <Form.Item name="technician_name" label="Diperbaiki Oleh (Teknisi)" rules={[{ required: true, message: 'Wajib diisi' }]}>
            <Input placeholder="Ketik nama teknisi secara manual" />
          </Form.Item>

          <Form.Item name="condition_before" label="Masalah / Keluhan">
            <Input.TextArea rows={2} placeholder="Deskripsikan masalah pada perangkat" />
          </Form.Item>
          <Form.Item name="condition_after" label="Tindakan Penyelesaian">
            <Input.TextArea rows={2} placeholder="Deskripsikan perbaikan yang dilakukan" />
          </Form.Item>
          <Form.Item name="notes" label="Catatan Teknisi">
            <Input.TextArea rows={2} placeholder="Catatan tambahan (opsional)" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
