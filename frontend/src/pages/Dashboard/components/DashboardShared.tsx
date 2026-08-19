import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Skeleton } from 'antd'
import {
  HddOutlined,
  FileTextOutlined,
  LaptopOutlined,
  AppstoreOutlined,
  ArrowRightOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  StopOutlined,
} from '@ant-design/icons'

export const C = {
  teal:       '#006d75',
  tealLight:  '#13c2c2',
  tealBg:     '#e6fffb',
  blue:       '#1d39c4',
  blueLight:  '#597ef7',
  purple:     '#7c3aed',
  purpleLight:'#a78bfa',
  orange:     '#d4380d',
  orangeLight:'#ff7a45',
  surface:    '#ffffff',
  bg:         '#f0f4f8',
  border:     '#e2e8f0',
  textPri:    '#0f172a',
  textSec:    '#64748b',
  textMuted:  '#94a3b8',
  green:      '#16a34a',
  yellow:     '#d97706',
  red:        '#dc2626',
  grey:       '#94a3b8',
}

export const CATEGORY = {
  physical: {
    icon: <HddOutlined />,
    gradient: `linear-gradient(135deg, ${C.teal} 0%, ${C.tealLight} 100%)`,
    color: C.teal,
    label: 'Aset Physical',
    path: '/physical-assets',
  },
  notebook: {
    icon: <LaptopOutlined />,
    gradient: `linear-gradient(135deg, ${C.blue} 0%, ${C.blueLight} 100%)`,
    color: C.blue,
    label: 'Aset Notebook',
    path: '/notebook-assets',
  },
  license: {
    icon: <FileTextOutlined />,
    gradient: `linear-gradient(135deg, ${C.purple} 0%, ${C.purpleLight} 100%)`,
    color: C.purple,
    label: 'Aset Lisensi',
    path: '/license-assets',
  },
  software: {
    icon: <AppstoreOutlined />,
    gradient: `linear-gradient(135deg, ${C.orange} 0%, ${C.orangeLight} 100%)`,
    color: C.orange,
    label: 'Aset Software',
    path: '/software-assets',
  },
} as const

export const STATUS_ICON: Record<string, React.ReactNode> = {
  Active:          <CheckCircleOutlined style={{ color: C.green }} />,
  active:          <CheckCircleOutlined style={{ color: C.green }} />,
  Aktif:           <CheckCircleOutlined style={{ color: C.green }} />,
  'In Use':        <CheckCircleOutlined style={{ color: C.green }} />,
  'In Stock':      <CheckCircleOutlined style={{ color: C.blue }} />,
  Maintenance:     <SyncOutlined spin style={{ color: C.yellow }} />,
  Decommissioned:  <StopOutlined style={{ color: C.red }} />,
  High:            <WarningOutlined style={{ color: C.red }} />,
  Medium:          <WarningOutlined style={{ color: C.yellow }} />,
  Low:             <CheckCircleOutlined style={{ color: C.green }} />,
  Inactive:        <StopOutlined style={{ color: C.red }} />,
  inactive:        <StopOutlined style={{ color: C.red }} />,
  Nonaktif:        <StopOutlined style={{ color: C.red }} />,
  Disposed:        <StopOutlined style={{ color: C.grey }} />,
}

export const STATUS_COLOR: Record<string, string> = {
  Active: C.green, active: C.green, Aktif: C.green, 'In Use': C.green,
  'In Stock': '#0284c7',
  Maintenance: C.yellow,
  Decommissioned: C.red,
  Disposed: C.grey,
  Inactive: '#dc2626', inactive: '#dc2626', Nonaktif: '#dc2626',
  High: C.red, Medium: C.yellow, Low: C.green,
  Allocated: C.blue, PendingReturn: C.yellow, Returned: C.grey,
}

export function StatCard({
  label, value, icon, gradient, color, path, loading
}: {
  label: string; value: number; icon: React.ReactNode
  gradient: string; color: string; path?: string; loading: boolean
}) {
  const navigate = useNavigate()
  return (
    <div
      onClick={() => path && navigate(path)}
      style={{
        background: C.surface,
        borderRadius: 16,
        border: `1px solid ${C.border}`,
        padding: '20px 22px',
        cursor: path ? 'pointer' : 'default',
        transition: 'all .2s ease',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={e => {
        if (!path) return
        const el = e.currentTarget as HTMLElement
        el.style.boxShadow = `0 12px 32px ${color}22`
        el.style.transform = 'translateY(-3px)'
        el.style.borderColor = color
      }}
      onMouseLeave={e => {
        if (!path) return
        const el = e.currentTarget as HTMLElement
        el.style.boxShadow = 'none'
        el.style.transform = 'translateY(0)'
        el.style.borderColor = C.border
      }}
    >
      <div style={{
        position: 'absolute', top: -20, right: -20,
        width: 80, height: 80, borderRadius: '50%',
        background: gradient, opacity: .08,
      }} />
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: gradient,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 20, color: '#fff',
        }}>
          {icon}
        </div>
        {path && <ArrowRightOutlined style={{ color: C.textMuted, fontSize: 12, marginTop: 4 }} />}
      </div>
      <div style={{ fontSize: 11, fontWeight: 700, color: C.textMuted, letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: 4 }}>
        {label}
      </div>
      {loading
        ? <Skeleton.Button active size="small" style={{ width: 70, height: 34 }} />
        : <div style={{ fontSize: 32, fontWeight: 800, color: C.textPri, lineHeight: 1 }}>
            {value.toLocaleString()}
          </div>
      }
    </div>
  )
}

export function PanelCard({ title, subtitle, extra, children, style }: {
  title: string; subtitle?: string; extra?: React.ReactNode
  children: React.ReactNode; style?: React.CSSProperties
}) {
  return (
    <div style={{
      background: C.surface,
      borderRadius: 16,
      border: `1px solid ${C.border}`,
      padding: '20px 22px',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      ...style,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: C.textPri }}>{title}</div>
          {subtitle && <div style={{ fontSize: 12, color: C.textSec, marginTop: 2 }}>{subtitle}</div>}
        </div>
        {extra}
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>{children}</div>
    </div>
  )
}
