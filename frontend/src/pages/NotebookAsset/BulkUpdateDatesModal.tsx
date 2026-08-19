import { useEffect } from 'react'
import { Modal, Form, Select, DatePicker, message } from 'antd'
import { useNotebookDeviceTypes, useBulkUpdateNotebookDates } from '@/api/useNotebookAssets'

interface BulkUpdateDatesModalProps {
  open: boolean
  onClose: () => void
}

export default function BulkUpdateDatesModal({ open, onClose }: BulkUpdateDatesModalProps) {
  const [form] = Form.useForm()
  const { data: deviceTypes, isLoading: isLoadingDeviceTypes } = useNotebookDeviceTypes()
  const bulkUpdateMutation = useBulkUpdateNotebookDates()

  useEffect(() => {
    if (open) {
      form.resetFields()
    }
  }, [open, form])

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      
      const payload = {
        device_type: values.device_type,
        activation_date: values.activation_date ? values.activation_date.format('YYYY-MM-DD') : null,
        contract_end_date: values.contract_end_date ? values.contract_end_date.format('YYYY-MM-DD') : null,
      }

      if (!payload.activation_date && !payload.contract_end_date) {
        message.warning('Harap isi setidaknya satu tanggal (Aktivasi atau Akhir Kontrak)')
        return
      }

      const res = await bulkUpdateMutation.mutateAsync(payload)
      message.success(res.message || 'Berhasil mengupdate tanggal secara massal')
      onClose()
    } catch (error: any) {
      if (error?.response?.data?.message) {
        message.error(error.response.data.message)
      } else if (error?.errorFields) {
        // Validation error from form, do nothing
      } else {
        message.error('Gagal mengupdate tanggal secara massal')
      }
    }
  }

  return (
    <Modal
      title="Update Tanggal Berdasarkan Tipe Perangkat"
      open={open}
      onCancel={onClose}
      onOk={handleSubmit}
      confirmLoading={bulkUpdateMutation.isPending}
      okText="Simpan"
      cancelText="Batal"
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        className="mt-4"
      >
        <Form.Item
          name="device_type"
          label="Tipe Perangkat (Device Type)"
          rules={[{ required: true, message: 'Harap pilih tipe perangkat!' }]}
        >
          <Select
            showSearch
            placeholder="Pilih Tipe Perangkat"
            loading={isLoadingDeviceTypes}
            options={deviceTypes?.map(type => ({ label: type, value: type })) || []}
          />
        </Form.Item>

        <Form.Item
          name="activation_date"
          label="Tanggal Aktivasi (Update Masal)"
          help="Kosongkan jika tidak ingin mengubah tanggal aktivasi."
        >
          <DatePicker className="w-full" format="YYYY-MM-DD" placeholder="Pilih Tanggal Aktivasi" />
        </Form.Item>

        <Form.Item
          name="contract_end_date"
          label="Tanggal Akhir Kontrak (Update Masal)"
          help="Kosongkan jika tidak ingin mengubah tanggal akhir kontrak."
        >
          <DatePicker className="w-full" format="YYYY-MM-DD" placeholder="Pilih Tanggal Akhir Kontrak" />
        </Form.Item>
      </Form>
    </Modal>
  )
}
