import React, { useState, useEffect } from 'react'
import { Modal, Form, Checkbox, Input, Button, Space, Divider, message, Card, Row, Col, Radio } from 'antd'
import { PlusOutlined, DeleteOutlined, FilePdfOutlined, ImportOutlined, ExportOutlined } from '@ant-design/icons'
import { NotebookAsset } from '../../types'
import { downloadPdf } from '../../api/exportUtils'

export interface CustomItem {
  name: string
  spec: string
  quantity: string
  keterangan: string
}

interface BASTModalProps {
  open: boolean
  onClose: () => void
  notebook: NotebookAsset | null
  defaultIsReturn?: boolean
}

export const BASTModal: React.FC<BASTModalProps> = ({ open, onClose, notebook, defaultIsReturn }) => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [docType, setDocType] = useState<'handover' | 'return'>('handover')

  const isGudang = !notebook?.user_name || notebook?.user_name.toLowerCase() === 'gudang sti'

  useEffect(() => {
    if (open && notebook) {
      // Find last actual employee from history if returned to gudang
      const histories = (notebook as any).user_histories || []
      const lastHolderHistory = histories.find((h: any) => h.from_user_name && h.from_user_name.toLowerCase() !== 'gudang sti')
      const lastEmployeeName = lastHolderHistory?.from_user_name || (!isGudang ? notebook.user_name : '')

      const shouldDefaultReturn = defaultIsReturn !== undefined ? defaultIsReturn : isGudang
      const initialDocType = shouldDefaultReturn ? 'return' : 'handover'
      setDocType(initialDocType)

      if (initialDocType === 'return') {
        form.setFieldsValue({
          doc_type: 'return',
          giver: lastEmployeeName || '',
          receiver: 'Sistem Teknologi Informasi',
          include_tas: false,
          spec_display: '',
          spec_battery: '',
          spec_keyboard: '',
          spec_warranty: 'ProSupport and Next Business Day Onsite Service for 36 Month(s)',
          custom_items: [],
        })
      } else {
        form.setFieldsValue({
          doc_type: 'handover',
          giver: 'Sistem Teknologi Informasi',
          receiver: !isGudang ? notebook.user_name : '',
          include_tas: false,
          spec_display: '',
          spec_battery: '',
          spec_keyboard: '',
          spec_warranty: 'ProSupport and Next Business Day Onsite Service for 36 Month(s)',
          custom_items: [],
        })
      }
    }
  }, [open, notebook, form, isGudang, defaultIsReturn])

  const handleDocTypeChange = (val: 'handover' | 'return') => {
    setDocType(val)
    const histories = (notebook as any)?.user_histories || []
    const lastHolderHistory = histories.find((h: any) => h.from_user_name && h.from_user_name.toLowerCase() !== 'gudang sti')
    const lastEmployeeName = lastHolderHistory?.from_user_name || (!isGudang ? notebook?.user_name : '')

    if (val === 'return') {
      form.setFieldsValue({
        giver: lastEmployeeName || '',
        receiver: 'Sistem Teknologi Informasi',
      })
    } else {
      form.setFieldsValue({
        giver: 'Sistem Teknologi Informasi',
        receiver: !isGudang ? notebook?.user_name : '',
      })
    }
  }

  const handleDownload = async () => {
    if (!notebook) return
    try {
      setLoading(true)
      const values = await form.validateFields()
      const isReturn = values.doc_type === 'return'
      
      const success = await downloadPdf(
        `/notebook-assets/${notebook.id}/bast`,
        `BAST_${isReturn ? 'Pengembalian' : 'SerahTerima'}_${notebook.asset_no || notebook.serial_number || notebook.id}.pdf`,
        {
          is_return: isReturn ? 1 : 0,
          giver: values.giver || (isReturn ? '(.........................)' : 'Sistem Teknologi Informasi'),
          receiver: values.receiver || (isReturn ? 'Sistem Teknologi Informasi' : '(.........................)'),
          include_tas: values.include_tas ? 1 : 0,
          spec_display: values.spec_display || '',
          spec_battery: values.spec_battery || '',
          spec_keyboard: values.spec_keyboard || '',
          spec_warranty: values.spec_warranty || '',
          custom_items: values.custom_items || [],
        }
      )
      
      if (success) {
        message.success('BAST PDF berhasil diunduh!')
        onClose()
      }
    } catch (err: any) {
      console.error(err)
      message.error('Gagal mengunduh BAST PDF')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FilePdfOutlined style={{ color: '#ff4d4f', fontSize: 20 }} />
          <span>Kustomisasi Form BAST (Berita Acara Serah Terima / Pengembalian)</span>
        </div>
      }
      open={open}
      onCancel={onClose}
      width={750}
      footer={[
        <Button key="cancel" onClick={onClose}>
          Batal
        </Button>,
        <Button
          key="download"
          type="primary"
          icon={<FilePdfOutlined />}
          loading={loading}
          onClick={handleDownload}
          style={{ backgroundColor: '#1890ff' }}
        >
          Unduh BAST PDF
        </Button>,
      ]}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
      >
        <Card size="small" style={{ marginBottom: 16, backgroundColor: '#f0f5ff', borderColor: '#adc6ff' }}>
          <Form.Item
            name="doc_type"
            label={<strong>Jenis Dokumen BAST yang Dicetak:</strong>}
            style={{ marginBottom: 0 }}
          >
            <Radio.Group
              onChange={(e) => handleDocTypeChange(e.target.value)}
              buttonStyle="solid"
            >
              <Radio.Button value="handover">
                <ExportOutlined style={{ marginRight: 6 }} />
                Serah Terima ke Karyawan (Pemberian Unit)
              </Radio.Button>
              <Radio.Button value="return">
                <ImportOutlined style={{ marginRight: 6 }} />
                Pengembalian dari Karyawan ke STI (Return)
              </Radio.Button>
            </Radio.Group>
          </Form.Item>
        </Card>

        <Card size="small" style={{ marginBottom: 16, backgroundColor: '#fafafa' }}>
          <Form.Item name="include_tas" valuePropName="checked" noStyle>
            <Checkbox>Sertakan Item Tas Notebook (Default: Tidak Dapat Tas)</Checkbox>
          </Form.Item>
        </Card>

        <Divider orientation={"left" as any} style={{ fontSize: 13, margin: '12px 0' }}>
          Pihak Penandatangan BAST ({docType === 'return' ? 'Pengembalian Unit' : 'Serah Terima Unit'})
        </Divider>

        <Row gutter={12}>
          <Col span={12}>
            <Form.Item
              name="giver"
              label={docType === 'return' ? 'Diserahkan Oleh (Karyawan yang Mengembalikan)' : 'Diserahkan Oleh (Pihak IT / STI)'}
              tooltip="Pihak yang menyerahkan unit notebook"
            >
              <Input placeholder={docType === 'return' ? 'Nama Karyawan yang Mengembalikan' : 'Sistem Teknologi Informasi'} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="receiver"
              label={docType === 'return' ? 'Diterima Oleh (Pihak IT / STI)' : 'Diterima Oleh (Nama Karyawan Penerima)'}
              tooltip="Pihak yang menerima unit notebook"
            >
              <Input placeholder={docType === 'return' ? 'Sistem Teknologi Informasi' : 'Kosongkan jika belum ada penerima (.........................)'} />
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation={"left" as any} style={{ fontSize: 13, margin: '12px 0' }}>
          Spesifikasi Tambahan (3 Baris Bawah Item 1)
        </Divider>

        <Form.Item
          name="spec_display"
          label="Spesifikasi Layar / Display (Opsional)"
          tooltip="Kosongkan jika tidak ada rincian layar khusus"
        >
          <Input placeholder="Contoh: 13.3&quot;, Non-Touch, FHD+, 300 nit, 45% NTSC, Anti-Glare" />
        </Form.Item>

        <Form.Item
          name="spec_battery"
          label="Spesifikasi Baterai (Opsional)"
          tooltip="Kosongkan jika tidak ada rincian baterai khusus"
        >
          <Input placeholder="Contoh: 3-cell, 45 Wh, ExpressCharge Capable" />
        </Form.Item>

        <Form.Item
          name="spec_keyboard"
          label="Spesifikasi Keyboard (Opsional)"
          tooltip="Kosongkan jika tidak ada rincian keyboard khusus"
        >
          <Input placeholder="Contoh: English US non-backlit Copilot key keyboard" />
        </Form.Item>

        <Form.Item name="spec_warranty" label="Garansi / Service">
          <Input placeholder="ProSupport and Next Business Day Onsite Service for 36 Month(s)" />
        </Form.Item>

        <Divider orientation={"left" as any} style={{ fontSize: 13, margin: '12px 0' }}>
          Item & Field Tambahan pada BAST
        </Divider>

        <Form.List name="custom_items">
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name, ...restField }) => (
                <Card
                  key={key}
                  size="small"
                  style={{ marginBottom: 12, border: '1px dashed #d9d9d9' }}
                  extra={
                    <Button type="text" danger icon={<DeleteOutlined />} onClick={() => remove(name)}>
                      Hapus
                    </Button>
                  }
                >
                  <Space style={{ display: 'flex', flexWrap: 'wrap' }} align="start">
                    <Form.Item
                      {...restField}
                      name={[name, 'name']}
                      label="Nama Item"
                      rules={[{ required: true, message: 'Wajib diisi' }]}
                      style={{ marginBottom: 8, width: 140 }}
                    >
                      <Input placeholder="Misal: Mouse Wireless" />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'spec']}
                      label="Spesifikasi"
                      style={{ marginBottom: 8, width: 180 }}
                    >
                      <Input placeholder="Misal: Logitech M185 Black" />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'quantity']}
                      label="Jumlah"
                      initialValue="1 (Satu) Unit"
                      style={{ marginBottom: 8, width: 120 }}
                    >
                      <Input placeholder="1 (Satu) Unit" />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'keterangan']}
                      label="Keterangan"
                      style={{ marginBottom: 8, width: 130 }}
                    >
                      <Input placeholder="Misal: Kondisi Baik" />
                    </Form.Item>
                  </Space>
                </Card>
              ))}
              <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                Tambah Item / Baris Tambahan BAST
              </Button>
            </>
          )}
        </Form.List>
      </Form>
    </Modal>
  )
}
