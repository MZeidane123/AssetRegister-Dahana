import { useState } from 'react'
import { Modal, Upload, Button, message, Typography, Space } from 'antd'
import { UploadOutlined, FileExcelOutlined } from '@ant-design/icons'
import type { UploadFile } from 'antd/es/upload/interface'
import client from '@/api/client'
import { useQueryClient } from '@tanstack/react-query'

const { Text } = Typography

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
      message.success('Data aset berhasil di-import dari Excel!')
      queryClient.invalidateQueries({ queryKey: ['asset-register'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      // Invalidate specific asset queries if they exist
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
      title="Import Aset dari Excel"
      open={visible}
      onCancel={onClose}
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
          Mulai Import
        </Button>,
      ]}
    >
      <Space direction="vertical" style={{ width: '100%', padding: '16px 0' }} size="middle">
        <Text>
          Pilih file Excel Register Aset (misalnya <code>IT Asset Register_Rev 2 Fix.xlsx</code>) untuk melakukan import data ke dalam sistem.
        </Text>
        <Upload {...props} maxCount={1}>
          <Button icon={<FileExcelOutlined />}>Pilih File Excel</Button>
        </Upload>
      </Space>
    </Modal>
  )
}
