import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Table, Input, Select, Tag, Typography, Button, Row, Col, Space } from 'antd'
import { SearchOutlined, UploadOutlined, DownloadOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { useAssetRegister } from '@/api/useAssetRegister'
import { downloadExcel } from '@/api/exportUtils'
import ImportModal from '@/components/ImportModal'

const { Title } = Typography

interface RegisterItem {
  type: string
  id: number
  name: string
  code: string | null
  serial: string | null
  classification: string | null
  brand: string | null
  location: string | null
  status: string
  risk: string | null
  updated_at: string
}

const typeColor: Record<string, string> = {
  Physical: 'blue',
  Lisensi: 'green',
  Notebook: 'orange',
  Software: 'purple',
}

const statusColor: Record<string, string> = {
  Active: 'blue',
  Maintenance: 'gold',
  Disposed: 'default',
  Decommissioned: 'red',
  Allocated: 'cyan',
  PendingReturn: 'orange',
  Returned: 'green',
  active: 'blue',
  inactive: 'default',
}

export default function AssetRegisterPage() {
  const navigate = useNavigate()
  const [type, setType] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [importModalVisible, setImportModalVisible] = useState(false)

  const { data, isLoading } = useAssetRegister({ type, search, page, per_page: 20 })

  const columns: ColumnsType<RegisterItem> = [
    {
      title: 'Tipe',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (t: string) => <Tag color={typeColor[t] || 'default'}>{t}</Tag>,
    },
    {
      title: 'Nama Aset',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      render: (text: string) => (
        <a style={{ cursor: 'pointer' }}>{text}</a>
      ),
    },
    {
      title: 'Kode/Nomor',
      dataIndex: 'code',
      key: 'code',
      ellipsis: true,
      render: (v: string | null) => v ?? '-',
    },
    {
      title: 'Serial/IP',
      dataIndex: 'serial',
      key: 'serial',
      ellipsis: true,
      render: (v: string | null) => v ?? '-',
    },
    {
      title: 'Klasifikasi',
      dataIndex: 'classification',
      key: 'classification',
      ellipsis: true,
      render: (v: string | null) => v ?? '-',
    },
    {
      title: 'Merk/Pengguna',
      dataIndex: 'brand',
      key: 'brand',
      ellipsis: true,
      render: (v: string | null) => v ?? '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (s: string) => <Tag color={statusColor[s] || 'default'}>{s}</Tag>,
    },
    {
      title: 'Update',
      dataIndex: 'updated_at',
      key: 'updated_at',
      width: 120,
      render: (d: string) => dayjs(d).format('DD/MM/YYYY'),
    },
  ]

  const handleRowClick = (record: RegisterItem) => {
    const routes: Record<string, string> = {
      Physical: `/physical-assets?id=${record.id}`,
      Lisensi: `/license-assets?id=${record.id}`,
      Notebook: `/notebook-assets?id=${record.id}`,
      Software: `/software-assets?id=${record.id}`,
    }
    const path = routes[record.type]
    if (path) navigate(path)
  }

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Title level={4} style={{ margin: 0 }}>
            Asset Register Terpadu
          </Title>
        </Col>
        <Col>
          <Space>
            <Button
              icon={<DownloadOutlined />}
              onClick={() => downloadExcel('/assets/import-template', {}, 'Template_Import_Aset_Dahana.xlsx')}
            >
              Unduh Template
            </Button>
            <Button
              type="primary"
              icon={<UploadOutlined />}
              onClick={() => setImportModalVisible(true)}
            >
              Import Excel
            </Button>
          </Space>
        </Col>
      </Row>

      <Card size="small" style={{ marginBottom: 16, borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={8}>
            <Input
              placeholder="Cari aset..."
              prefix={<SearchOutlined />}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              value={type}
              onChange={(v) => {
                setType(v)
                setPage(1)
              }}
              style={{ width: '100%' }}
            >
              <Select.Option value="all">Semua Tipe</Select.Option>
              <Select.Option value="physical">Physical</Select.Option>
              <Select.Option value="license">Lisensi</Select.Option>
              <Select.Option value="notebook">Notebook</Select.Option>
              <Select.Option value="software">Software</Select.Option>
            </Select>
          </Col>
        </Row>
      </Card>

      <Card
        styles={{ body: { padding: 0 } }}
        style={{ borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)', overflow: 'hidden' }}
      >
        <Table<RegisterItem>
          columns={columns}
          dataSource={data?.data}
          rowKey={(r) => `${r.type}-${r.id}`}
          loading={isLoading}
          pagination={{
            current: data?.current_page || page,
            pageSize: data?.per_page || 20,
            total: data?.total || 0,
            onChange: (p) => setPage(p),
            showSizeChanger: false,
          }}
          onRow={(record) => ({
            onClick: () => handleRowClick(record),
            style: { cursor: 'pointer' },
          })}
          locale={{ emptyText: 'Tidak ada data aset' }}
          scroll={{ x: 800 }}
        />
      </Card>
      <ImportModal visible={importModalVisible} onClose={() => setImportModalVisible(false)} />
    </div>
  )
}
