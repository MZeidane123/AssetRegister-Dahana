import { useState } from 'react'
import { Tabs, Button, Dropdown, message } from 'antd'
import {
  FileExcelOutlined,
  DownOutlined,
  LaptopOutlined,
  HddOutlined,
  AppstoreOutlined,
  FileTextOutlined,
  CloudServerOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import 'dayjs/locale/id'
import { GlobalDashboard } from './components/GlobalDashboard'
import { PhysicalDashboard } from './components/PhysicalDashboard'
import { NotebookDashboard } from './components/NotebookDashboard'
import { LicenseDashboard } from './components/LicenseDashboard'
import { SoftwareDashboard } from './components/SoftwareDashboard'
import { C } from './components/DashboardShared'
import { useDashboard } from '@/api/useDashboard'
import { downloadExcel } from '@/api/exportUtils'

dayjs.locale('id')

export default function DashboardPage() {
  const { data, isLoading } = useDashboard()
  const [activeTab, setActiveTab] = useState('overview')
  const [exporting, setExporting] = useState(false)

  const handleExport = async (type: string) => {
    setExporting(true)
    const hide = message.loading('Mempersiapkan data ekspor Excel...', 0)
    try {
      const now = dayjs().format('YYYYMMDD_HHmmss')
      if (type === 'all') {
        await downloadExcel('/dashboard/export-all', {}, `Laporan_Master_Semua_Aset_PT_DAHANA_${now}.xlsx`)
        message.success('Master Laporan Seluruh Aset berhasil diekspor!')
      } else if (type === 'notebook') {
        await downloadExcel('/notebook-assets/export', {}, `Laporan_Aset_Notebook_${now}.xlsx`)
        message.success('Laporan Aset Notebook berhasil diekspor!')
      } else if (type === 'physical') {
        await downloadExcel('/physical-assets/export', {}, `Laporan_Aset_Physical_${now}.xlsx`)
        message.success('Laporan Aset Fisik berhasil diekspor!')
      } else if (type === 'software') {
        await downloadExcel('/software-app-assets/export', {}, `Laporan_Aset_Software_${now}.xlsx`)
        message.success('Laporan Aset Software berhasil diekspor!')
      } else if (type === 'license') {
        await downloadExcel('/license-assets/export', {}, `Laporan_Aset_Lisensi_${now}.xlsx`)
        message.success('Laporan Aset Lisensi berhasil diekspor!')
      } else if (type === 'server') {
        await downloadExcel('/server-assets/export', {}, `Laporan_Aset_Server_Network_${now}.xlsx`)
        message.success('Laporan Aset Server & Jaringan berhasil diekspor!')
      }
    } finally {
      hide()
      setExporting(false)
    }
  }

  const exportMenuItems = [
    {
      key: 'all',
      icon: <FileExcelOutlined style={{ color: '#16a34a', fontSize: 16 }} />,
      label: <span style={{ fontWeight: 700, color: '#0f172a' }}>Export Semua Aset (Multi-Sheet Master Report)</span>,
      onClick: () => handleExport('all'),
    },
    { type: 'divider' as const },
    {
      key: 'notebook',
      icon: <LaptopOutlined style={{ color: '#1d39c4' }} />,
      label: 'Export Aset Notebook (.xlsx)',
      onClick: () => handleExport('notebook'),
    },
    {
      key: 'physical',
      icon: <HddOutlined style={{ color: '#006d75' }} />,
      label: 'Export Aset Fisik & Hardware (.xlsx)',
      onClick: () => handleExport('physical'),
    },
    {
      key: 'software',
      icon: <AppstoreOutlined style={{ color: '#d4380d' }} />,
      label: 'Export Aset Software & Aplikasi (.xlsx)',
      onClick: () => handleExport('software'),
    },
    {
      key: 'license',
      icon: <FileTextOutlined style={{ color: '#7c3aed' }} />,
      label: 'Export Aset Lisensi (.xlsx)',
      onClick: () => handleExport('license'),
    },
    {
      key: 'server',
      icon: <CloudServerOutlined style={{ color: '#0284c7' }} />,
      label: 'Export Aset Server & Jaringan (.xlsx)',
      onClick: () => handleExport('server'),
    },
  ]

  return (
    <div style={{ margin: -24, padding: '28px 32px', background: C.bg, minHeight: 'calc(100vh - 112px)' }}>
      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 28 }}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: C.teal, letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 4 }}>
            Dashboard
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, color: C.textPri, lineHeight: 1.2 }}>
            Asset Overview
          </div>
          <div style={{ fontSize: 13, color: C.textSec, marginTop: 4 }}>
            SIM Aset IT — PT DAHANA
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Dropdown menu={{ items: exportMenuItems }} placement="bottomRight" arrow trigger={['click']}>
            <Button
              loading={exporting}
              icon={<FileExcelOutlined style={{ color: '#16a34a', fontSize: 14 }} />}
              style={{
                borderRadius: 8,
                fontWeight: 600,
                fontSize: 13,
                height: 38,
                padding: '0 14px',
                borderColor: '#bbf7d0',
                background: '#f0fdf4',
                color: '#15803d',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
              }}
            >
              <span>Export Excel</span>
              <DownOutlined style={{ fontSize: 10, color: '#16a34a', marginLeft: 2 }} />
            </Button>
          </Dropdown>

          <div style={{
            textAlign: 'right',
            background: C.surface,
            borderRadius: 12,
            border: `1px solid ${C.border}`,
            padding: '10px 18px',
          }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: C.textPri }}>
              {dayjs().format('dddd, D MMMM YYYY')}
            </div>
            <div style={{ fontSize: 11, color: C.textSec, marginTop: 2 }}>
              <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: C.green, marginRight: 5, verticalAlign: 'middle' }} />
              Sistem Aktif
            </div>
          </div>
        </div>
      </div>

      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        size="large"
        items={[
          {
            key: 'overview',
            label: 'Global Overview',
            children: <GlobalDashboard data={data} isLoading={isLoading} />,
          },
          {
            key: 'physical',
            label: 'Aset Physical',
            children: <PhysicalDashboard data={data} isLoading={isLoading} />,
          },
          {
            key: 'notebook',
            label: 'Aset Notebook',
            children: <NotebookDashboard data={data} isLoading={isLoading} />,
          },
          {
            key: 'license',
            label: 'Aset Lisensi',
            children: <LicenseDashboard data={data} isLoading={isLoading} />,
          },
          {
            key: 'software',
            label: 'Aset Software',
            children: <SoftwareDashboard data={data} isLoading={isLoading} />,
          },
        ]}
      />
    </div>
  )
}
