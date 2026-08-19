import { useState } from 'react'
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Space,
  Tag,
  Progress,
  message,
  Card,
  Typography,
  Divider,
} from 'antd'
import { PlusOutlined, ToolOutlined, CalendarOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import {
  useServerMaintenanceLogs,
  useCreateServerMaintenanceLog,
  useServerMaintenanceSchedules,
  useCreateServerMaintenanceSchedule,
} from '@/api/useServerAssets'
import {
  useMaintenanceLogs,
  useCreateMaintenanceLog,
  useMaintenanceSchedules,
  useCreateMaintenanceSchedule,
} from '@/api/usePhysicalAssets'
import { MaintenanceLog } from '@/types'

const { Text } = Typography

interface MaintenanceTabProps {
  assetType: 'server' | 'physical'
  assetId: number
}

export default function MaintenanceTab({ assetType, assetId }: MaintenanceTabProps) {
  const [isLogModalOpen, setIsLogModalOpen] = useState(false)
  const [isSchedModalOpen, setIsSchedModalOpen] = useState(false)
  const [logForm] = Form.useForm()
  const [schedForm] = Form.useForm()

  // Logs hooks
  const serverLogs = useServerMaintenanceLogs(assetType === 'server' ? assetId : 0)
  const physicalLogs = useMaintenanceLogs(assetType === 'physical' ? assetId : 0)
  const createServerLog = useCreateServerMaintenanceLog()
  const createPhysicalLog = useCreateMaintenanceLog()

  const logs = assetType === 'server' ? serverLogs.data : physicalLogs.data
  const isLogsLoading = assetType === 'server' ? serverLogs.isLoading : physicalLogs.isLoading
  const isLogSubmitting = createServerLog.isPending || createPhysicalLog.isPending

  // Schedules hooks
  const serverSchedules = useServerMaintenanceSchedules(assetType === 'server' ? assetId : 0)
  const physicalSchedules = useMaintenanceSchedules(assetType === 'physical' ? assetId : 0)
  const createServerSchedule = useCreateServerMaintenanceSchedule()
  const createPhysicalSchedule = useCreateMaintenanceSchedule()

  const schedules = assetType === 'server' ? serverSchedules.data : physicalSchedules.data
  const isSchedulesLoading = assetType === 'server' ? serverSchedules.isLoading : physicalSchedules.isLoading
  const isSchedSubmitting = createServerSchedule.isPending || createPhysicalSchedule.isPending

  // Handle submit Log
  const handleLogSubmit = async () => {
    try {
      const values = await logForm.validateFields()
      const payload = {
        ...values,
        performed_date: values.performed_date.format('YYYY-MM-DD'),
      }

      if (assetType === 'server') {
        await createServerLog.mutateAsync({ assetId, data: payload })
      } else {
        await createPhysicalLog.mutateAsync({ assetId, ...payload })
      }

      message.success('Log Healthy Check / Maintenance berhasil disimpan')
      setIsLogModalOpen(false)
      logForm.resetFields()
    } catch {
      message.error('Gagal menyimpan log maintenance')
    }
  }

  // Handle submit Schedule
  const handleSchedSubmit = async () => {
    try {
      const values = await schedForm.validateFields()
      const payload = {
        ...values,
        scheduled_date: values.scheduled_date.format('YYYY-MM-DD'),
      }

      if (assetType === 'server') {
        await createServerSchedule.mutateAsync({ assetId, ...payload })
      } else {
        await createPhysicalSchedule.mutateAsync({ assetId, ...payload })
      }

      message.success('Jadwal Pemeliharaan berhasil ditambahkan! Sistem akan memberi notifikasi sesuai jadwal.')
      setIsSchedModalOpen(false)
      schedForm.resetFields()
    } catch {
      message.error('Gagal menyimpan jadwal pemeliharaan')
    }
  }

  const scheduleColumns = [
    {
      title: 'Tanggal Terjadwal',
      dataIndex: 'scheduled_date',
      key: 'scheduled_date',
      render: (val: string) => (
        <Space>
          <CalendarOutlined style={{ color: '#1890ff' }} />
          <Text strong>{val ? dayjs(val).format('DD MMM YYYY') : '-'}</Text>
        </Space>
      ),
    },
    {
      title: 'Tipe Pemeliharaan',
      dataIndex: 'maintenance_type',
      key: 'maintenance_type',
      render: (type: string) => <Tag color="blue">{type}</Tag>,
    },
    {
      title: 'Deskripsi',
      dataIndex: 'description',
      key: 'description',
      render: (text: string) => text || '-',
    },
    {
      title: 'Penanggung Jawab',
      dataIndex: 'assigned_to',
      key: 'assigned_to',
      render: (text: string) => text || '-',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        if (status === 'Completed') return <Tag color="green">Selesai</Tag>
        return <Tag color="gold">Terjadwal (Scheduled)</Tag>
      },
    },
  ]

  const logColumns = [
    {
      title: 'Tanggal Pengecekan',
      dataIndex: 'performed_date',
      key: 'performed_date',
      render: (val: string) => (val ? dayjs(val).format('DD MMM YYYY') : '-'),
    },
    {
      title: 'Tindakan / Subjek',
      dataIndex: 'action',
      key: 'action',
      render: (text: string) => <Text strong>{text}</Text>,
    },
    ...(assetType === 'server'
      ? [
          {
            title: 'Metrik Kesehatan (Healthy Check)',
            key: 'metrics',
            render: (_: any, record: MaintenanceLog) => (
              <Space direction="vertical" style={{ width: '100%' }} size={2}>
                {record.cpu_usage !== null && record.cpu_usage !== undefined && (
                  <div style={{ fontSize: 12 }}>
                    <span>CPU: {record.cpu_usage}%</span>
                    <Progress
                      percent={record.cpu_usage}
                      size="small"
                      status={record.cpu_usage > 85 ? 'exception' : record.cpu_usage > 70 ? 'normal' : 'success'}
                    />
                  </div>
                )}
                {record.ram_usage !== null && record.ram_usage !== undefined && (
                  <div style={{ fontSize: 12 }}>
                    <span>RAM: {record.ram_usage}%</span>
                    <Progress
                      percent={record.ram_usage}
                      size="small"
                      status={record.ram_usage > 85 ? 'exception' : record.ram_usage > 70 ? 'normal' : 'success'}
                    />
                  </div>
                )}
                {record.storage_usage !== null && record.storage_usage !== undefined && (
                  <div style={{ fontSize: 12 }}>
                    <span>Disk Storage: {record.storage_usage}%</span>
                    <Progress
                      percent={record.storage_usage}
                      size="small"
                      status={record.storage_usage > 90 ? 'exception' : 'normal'}
                    />
                  </div>
                )}
                {!record.cpu_usage && !record.ram_usage && !record.storage_usage && (
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    - Tidak ada metrik resource -
                  </Text>
                )}
              </Space>
            ),
          },
          {
            title: 'Status Patching',
            dataIndex: 'patching_status',
            key: 'patching_status',
            render: (status: string) => {
              if (status === 'Done') return <Tag color="green">Done (Telah Di-patch)</Tag>
              if (status === 'Pending') return <Tag color="orange">Pending Patch</Tag>
              if (status === 'N/A') return <Tag color="default">N/A</Tag>
              return '-'
            },
          },
        ]
      : []),
    {
      title: 'Catatan & Performer',
      key: 'details',
      render: (_: any, record: MaintenanceLog) => (
        <div>
          <div>{record.notes || '-'}</div>
          {record.performed_by && (
            <Text type="secondary" style={{ fontSize: 11 }}>
              Oleh: {record.performed_by}
            </Text>
          )}
        </div>
      ),
    },
  ]

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="middle">
      {/* SECTION 1: UPCOMING SCHEDULES (Picu Notifikasi Otomatis) */}
      <Card
        size="small"
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <Space>
              <CalendarOutlined style={{ color: '#1890ff' }} />
              <Text strong>Jadwal Pemeliharaan Mendatang (Pengingat Otomatis)</Text>
            </Space>
            <Button type="primary" size="small" icon={<PlusOutlined />} onClick={() => setIsSchedModalOpen(true)}>
              Tambah Jadwal Baru
            </Button>
          </div>
        }
      >
        <Table
          columns={scheduleColumns}
          dataSource={schedules || []}
          rowKey="id"
          loading={isSchedulesLoading}
          pagination={{ pageSize: 5 }}
          size="small"
        />
      </Card>

      <Divider style={{ margin: '4px 0' }} />

      {/* SECTION 2: PAST LOGS & HEALTHY CHECK */}
      <Card
        size="small"
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <Space>
              <ToolOutlined style={{ color: '#52c41a' }} />
              <Text strong>Riwayat Maintenance & Healthy Check Bulanan</Text>
            </Space>
            <Button size="small" icon={<PlusOutlined />} onClick={() => setIsLogModalOpen(true)}>
              Input Log Baru
            </Button>
          </div>
        }
      >
        <Table
          columns={logColumns}
          dataSource={logs || []}
          rowKey="id"
          loading={isLogsLoading}
          pagination={{ pageSize: 5 }}
          size="small"
        />
      </Card>

      {/* MODAL 1: ADD SCHEDULE */}
      <Modal
        title={
          <Space>
            <CalendarOutlined style={{ color: '#1890ff' }} />
            <span>Tambah Jadwal Pemeliharaan Mendatang</span>
          </Space>
        }
        open={isSchedModalOpen}
        onOk={handleSchedSubmit}
        onCancel={() => {
          setIsSchedModalOpen(false)
          schedForm.resetFields()
        }}
        confirmLoading={isSchedSubmitting}
        width={500}
      >
        <Form form={schedForm} layout="vertical" initialValues={{ scheduled_date: dayjs().add(1, 'day') }}>
          <Form.Item
            name="maintenance_type"
            label="Tipe Pemeliharaan"
            rules={[{ required: true, message: 'Wajib diisi' }]}
          >
            <Select placeholder="Pilih Tipe Pemeliharaan">
              <Select.Option value="Healthy Check Bulanan">Healthy Check Bulanan</Select.Option>
              <Select.Option value="Preventive Maintenance">Preventive Maintenance</Select.Option>
              <Select.Option value="Corrective Maintenance">Corrective Maintenance</Select.Option>
              <Select.Option value="Patching Kernel / OS">Patching Kernel / OS</Select.Option>
              <Select.Option value="Backup & Restore Test">Backup & Restore Test</Select.Option>
              <Select.Option value="Lainnya">Lainnya</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="description" label="Deskripsi / Catatan Rencana">
            <Input.TextArea rows={3} placeholder="Contoh: Pembersihan debu fisik server & tes kelayakan UPS" />
          </Form.Item>

          <Form.Item
            name="scheduled_date"
            label="Tanggal Terjadwal"
            rules={[{ required: true, message: 'Wajib memilih tanggal' }]}
          >
            <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
          </Form.Item>

          <Form.Item name="assigned_to" label="Penanggung Jawab (Staf IT)">
            <Input placeholder="Contoh: Zidan / Pak Ono" />
          </Form.Item>
        </Form>
      </Modal>

      {/* MODAL 2: ADD LOG */}
      <Modal
        title={
          <Space>
            <ToolOutlined style={{ color: '#52c41a' }} />
            <span>Input Healthy Check Bulanan & Log Maintenance (Riwayat)</span>
          </Space>
        }
        open={isLogModalOpen}
        onOk={handleLogSubmit}
        onCancel={() => {
          setIsLogModalOpen(false)
          logForm.resetFields()
        }}
        confirmLoading={isLogSubmitting}
        width={600}
      >
        <Form
          form={logForm}
          layout="vertical"
          initialValues={{ performed_date: dayjs(), patching_status: 'Done', action: 'Healthy Check Bulanan' }}
        >
          <Form.Item
            name="action"
            label="Tindakan / Subjek Maintenance"
            rules={[{ required: true, message: 'Wajib diisi' }]}
          >
            <Input placeholder="Contoh: Healthy Check Bulanan / Patching Kernel" />
          </Form.Item>

          {assetType === 'server' && (
            <Card title="Metrik Penggunaan Resource (Healthy Check)" size="small" style={{ marginBottom: 16, background: '#fafafa' }}>
              <Space style={{ display: 'flex' }} align="baseline">
                <Form.Item name="cpu_usage" label="Penggunaan CPU (%)">
                  <InputNumber
                    min={0}
                    max={100}
                    formatter={(val) => `${val}%`}
                    parser={(val) => val?.replace('%', '') as any}
                    placeholder="Contoh: 45"
                  />
                </Form.Item>
                <Form.Item name="ram_usage" label="Penggunaan RAM (%)">
                  <InputNumber
                    min={0}
                    max={100}
                    formatter={(val) => `${val}%`}
                    parser={(val) => val?.replace('%', '') as any}
                    placeholder="Contoh: 60"
                  />
                </Form.Item>
                <Form.Item name="storage_usage" label="Sisa Storage (%)">
                  <InputNumber
                    min={0}
                    max={100}
                    formatter={(val) => `${val}%`}
                    parser={(val) => val?.replace('%', '') as any}
                    placeholder="Contoh: 30"
                  />
                </Form.Item>
              </Space>

              <Form.Item name="patching_status" label="Status Patching OS">
                <Select
                  options={[
                    { label: 'Done (Patching Selesai / Terupdate)', value: 'Done' },
                    { label: 'Pending (Perlu Schedule Maintenance)', value: 'Pending' },
                    { label: 'N/A (Tidak Memerlukan Patching)', value: 'N/A' },
                  ]}
                />
              </Form.Item>
            </Card>
          )}

          <Form.Item name="notes" label="Catatan / Temuan Hasil Pengecekan">
            <Input.TextArea
              rows={3}
              placeholder="Contoh: Disk C aman, CPU sempat spike jam 10 malam karena backup otomatis."
            />
          </Form.Item>

          <Space style={{ display: 'flex' }}>
            <Form.Item name="performed_date" label="Tanggal Pengecekan" rules={[{ required: true }]}>
              <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
            </Form.Item>
            <Form.Item name="performed_by" label="Petugas (Staf IT)">
              <Input placeholder="Nama Petugas" />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </Space>
  )
}
