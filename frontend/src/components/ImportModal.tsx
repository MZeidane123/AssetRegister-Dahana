import { useState } from 'react'
import { Modal, Upload, Button, message, Space } from 'antd'
import { UploadOutlined, FileExcelOutlined } from '@ant-design/icons'
import type { UploadFile } from 'antd/es/upload/interface'
import client from '@/api/client'
import { useQueryClient } from '@tanstack/react-query'

interface ImportModalProps {
  visible: boolean
  onClose: () => void
}

export default function ImportModal({ visible, onClose }: ImportModalProps) {
  const queryClient = useQueryClient()
  const [fileList, setFileList] = useState<UploadFile[]>([])
  const [importing, setImporting] = useState(false)

  const handleUpload = async () => {
    if (fileList.length === 0) {
      message.error('Silakan pilih file Excel terlebih dahulu!')
      return
    }

    const formData = new FormData()
    formData.append('file', fileList[0] as any)

    setImporting(true)
    try {
      await client.post('/assets/import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      message.success('Data aset berhasil di-import ke dalam sistem!')
      queryClient.invalidateQueries({ queryKey: ['asset-register'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      queryClient.invalidateQueries({ queryKey: ['physical-assets'] })
      queryClient.invalidateQueries({ queryKey: ['license-assets'] })
      queryClient.invalidateQueries({ queryKey: ['notebook-assets'] })
      queryClient.invalidateQueries({ queryKey: ['software-app-assets'] })
      setFileList([])
      onClose()
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Terjadi kesalahan saat meng-import data.'
      message.error(errorMsg)
    } finally {
      setImporting(false)
    }
  }

  const props = {
    onRemove: () => {
      setFileList([])
    },
    beforeUpload: (file: any) => {
      const isExcel =
        file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
        file.name.endsWith('.xlsx') ||
        file.name.endsWith('.xls')

      if (!isExcel) {
        message.error('Hanya diperbolehkan mengupload file Excel (.xlsx atau .xls)!')
        return Upload.LIST_IGNORE
      }
      setFileList([file])
      return false
    },
    fileList,
  }

  return (
    <Modal
      title={
        <Space>
          <FileExcelOutlined style={{ color: '#52c41a', fontSize: 18 }} />
          <span>Import Data Aset (Excel Bulk Import)</span>
        </Space>
      }
      open={visible}
      onCancel={onClose}
      width={600}
      footer={[
        <Button key="back" onClick={onClose} disabled={importing}>
          Batal
        </Button>,
        <Button
          key="submit"
          type="primary"
          icon={<UploadOutlined />}
          loading={importing}
          onClick={handleUpload}
          disabled={fileList.length === 0}
        >
          {importing ? 'Sedang Memproses...' : 'Mulai Import Data'}
        </Button>,
      ]}
    >
      <Space direction="vertical" style={{ width: '100%', padding: '12px 0' }} size="middle">
        <div>
          <Upload.Dragger {...props} maxCount={1} style={{ padding: 24 }}>
            <p className="ant-upload-drag-icon" style={{ marginBottom: 8 }}>
              <FileExcelOutlined style={{ fontSize: 42, color: '#52c41a' }} />
            </p>
            <p className="ant-upload-text" style={{ fontSize: 15, fontWeight: 500, margin: 0 }}>
              Klik atau geser file Excel ke area ini
            </p>
            <p className="ant-upload-hint" style={{ fontSize: 12, color: '#8c8c8c', marginTop: 4 }}>
              Mendukung format .xlsx dan .xls
            </p>
          </Upload.Dragger>
        </div>
      </Space>
    </Modal>
  )
}
