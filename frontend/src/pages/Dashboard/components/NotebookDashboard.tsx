import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Skeleton, Tag, Tooltip } from 'antd'
import { ClockCircleOutlined, WarningOutlined, LaptopOutlined, UserOutlined, RightOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { C, CATEGORY, STATUS_COLOR, StatCard, PanelCard } from './DashboardShared'

const BRAND_COLORS = ['#1d39c4', '#0284c7', '#0891b2', '#7c3aed', '#16a34a', '#d97706', '#dc2626']

function DonutChart({ data, total, size = 180 }: { data: { label: string; value: number; color: string }[]; total: number; size?: number }) {
  const radius = size / 2
  const stroke = size * 0.14
  const r = radius - stroke / 2
  const circumference = 2 * Math.PI * r
  let offset = 0

  const segments = data.map((d) => {
    const pct = total > 0 ? d.value / total : 0
    const dash = pct * circumference
    const seg = { ...d, pct, dash, offset }
    offset += dash
    return seg
  })

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {segments.map((seg, i) => (
          <circle
            key={i}
            cx={radius}
            cy={radius}
            r={r}
            fill="none"
            stroke={seg.color}
            strokeWidth={stroke}
            strokeDasharray={`${seg.dash} ${circumference - seg.dash}`}
            strokeDashoffset={-seg.offset}
            style={{ transition: 'all 0.5s ease' }}
          />
        ))}
        {data.length === 0 && (
          <circle cx={radius} cy={radius} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
        )}
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', textAlign: 'center',
      }}>
        <div style={{ fontSize: size * 0.2, fontWeight: 900, color: C.textPri, lineHeight: 1 }}>{total.toLocaleString()}</div>
        <div style={{ fontSize: size * 0.09, color: C.textSec, fontWeight: 600, marginTop: 4 }}>Total</div>
      </div>
    </div>
  )
}

function RankedBar({ items, max, colorFn }: {
  items: { label: string; value: number }[];
  max: number;
  colorFn: (idx: number) => string;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {items.map((item, idx) => {
        const pct = max > 0 ? (item.value / max) * 100 : 0
        const color = colorFn(idx)
        return (
          <div key={item.label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0 }} />
                <span style={{
                  fontSize: 12, fontWeight: 600, color: C.textPri,
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 220,
                }}>{item.label}</span>
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color, marginLeft: 12, flexShrink: 0 }}>{item.value}</span>
            </div>
            <div style={{ height: 8, borderRadius: 99, background: '#f1f5f9', overflow: 'hidden' }}>
              <div style={{
                width: `${pct}%`, height: '100%', borderRadius: 99,
                background: color,
                transition: 'width 0.8s cubic-bezier(.4,0,.2,1)',
              }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function NotebookDashboard({ data, isLoading }: { data: any; isLoading: boolean }) {
  const navigate = useNavigate()
  const total = data?.totals?.notebook ?? 0
  const expiring = data?.expiring?.notebook ?? 0
  const meta = CATEGORY.notebook

  const statusData = useMemo(() => {
    if (!data?.status_distribution?.notebook) return []
    return Object.entries(data.status_distribution.notebook).map(([label, value]) => ({
      label,
      value: value as number,
      color: STATUS_COLOR[label] ?? C.grey,
    }))
  }, [data])

  const activeCount = useMemo(() => {
    const dist = data?.status_distribution?.notebook as Record<string, number> | undefined
    if (!dist) return 0
    return (dist['Active'] ?? 0) + (dist['active'] ?? 0) + (dist['Allocated'] ?? 0)
  }, [data])

  const vendorData = useMemo(() => {
    if (!data?.vendor_distribution?.notebook) return []
    return Object.entries(data.vendor_distribution.notebook)
      .map(([label, value]) => ({ label: label || 'Unknown', value: value as number }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 7)
  }, [data])

  const typeData = useMemo(() => {
    if (!data?.category_distribution?.notebook) return []
    return Object.entries(data.category_distribution.notebook)
      .map(([label, value]) => ({ label: label || 'Tidak Ada', value: value as number }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 7)
  }, [data])

  const recent = data?.recent_assets?.notebook ?? []
  const maxVendor = vendorData[0]?.value ?? 1
  const maxType = typeData[0]?.value ?? 1

  return (
    <>
      {/* Hero Banner */}
      <div style={{
        background: `linear-gradient(135deg, #004d55 0%, ${C.teal} 55%, ${C.tealLight} 100%)`,
        borderRadius: 20, padding: '28px 36px', marginBottom: 24,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        color: '#fff', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', right: -40, top: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,.05)' }} />
        <div style={{ position: 'absolute', right: 60, bottom: -60, width: 150, height: 150, borderRadius: '50%', background: 'rgba(255,255,255,.04)' }} />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 12, fontWeight: 600, opacity: .7, letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 8 }}>Notebook Dashboard</div>
          <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1, letterSpacing: '-2px' }}>
            {isLoading ? '–' : total.toLocaleString()}
          </div>
          <div style={{ fontSize: 14, opacity: .7, marginTop: 8 }}>Total Aset Notebook Terdaftar</div>
          <div style={{ display: 'flex', gap: 16, marginTop: 20 }}>
            <div style={{ background: 'rgba(255,255,255,.13)', borderRadius: 12, padding: '10px 20px', backdropFilter: 'blur(8px)' }}>
              <div style={{ fontSize: 20, fontWeight: 800 }}>{isLoading ? '–' : activeCount}</div>
              <div style={{ fontSize: 11, opacity: .75, fontWeight: 600, marginTop: 2 }}>✓ Aktif / Digunakan</div>
            </div>
            <div
              onClick={() => navigate('/notebook-assets')}
              style={{
                background: expiring > 0 ? 'rgba(220,38,38,.28)' : 'rgba(255,255,255,.08)',
                borderRadius: 12,
                padding: '10px 20px',
                border: expiring > 0 ? '1px solid rgba(220,38,38,.5)' : '1px solid rgba(255,255,255,.1)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              title="Klik untuk membuka data Aset Notebook"
            >
              <div style={{ fontSize: 20, fontWeight: 800 }}>{isLoading ? '–' : expiring}</div>
              <div style={{ fontSize: 11, opacity: .9, fontWeight: 600, marginTop: 2 }}>
                {expiring > 0 ? '⚠' : '✓'} Kontrak Berakhir ≤90 Hari {expiring > 0 && '➔'}
              </div>
            </div>
          </div>
        </div>
        <LaptopOutlined style={{ fontSize: 100, opacity: .1, position: 'relative', zIndex: 1 }} />
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Notebook" value={total} icon={meta.icon} gradient={meta.gradient} color={meta.color} loading={isLoading} />
        <StatCard label="Aktif / Digunakan" value={activeCount} icon={<UserOutlined />} gradient={`linear-gradient(135deg, ${C.green} 0%, #4ade80 100%)`} color={C.green} loading={isLoading} />
        <StatCard label="Jumlah Vendor" value={vendorData.length} icon={<LaptopOutlined />} gradient={`linear-gradient(135deg, ${C.teal} 0%, ${C.tealLight} 100%)`} color={C.teal} loading={isLoading} />
        <div style={{ cursor: 'pointer' }} onClick={() => navigate('/notebook-assets')}>
          <StatCard label="Kontrak Berakhir ≤90h" value={expiring} icon={<WarningOutlined />} gradient={`linear-gradient(135deg, ${C.red} 0%, #fb923c 100%)`} color={C.red} loading={isLoading} />
        </div>
      </div>

      {/* Charts Row: Status Donut + Device Types */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 16, marginBottom: 20 }}>

        {/* Status Distribution – custom donut + legend */}
        <PanelCard title="Distribusi Status" subtitle="Komposisi status aset notebook">
          {isLoading ? <Skeleton active paragraph={{ rows: 6 }} /> : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
              <DonutChart data={statusData} total={total} size={150} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, minWidth: 0 }}>
                {statusData.map((s) => {
                  const pct = total > 0 ? Math.round((s.value / total) * 100) : 0
                  return (
                    <div key={s.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                        <div style={{ width: 10, height: 10, borderRadius: 3, background: s.color, flexShrink: 0 }} />
                        <span style={{ fontSize: 12, fontWeight: 600, color: C.textPri, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.label}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: s.color }}>{s.value}</span>
                        <span style={{ fontSize: 11, color: C.textMuted }}>({pct}%)</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </PanelCard>

        {/* Device Type – ranked bar */}
        <PanelCard title="Distribusi Tipe Perangkat" subtitle="Berdasarkan jenis notebook / PC">
          {isLoading ? <Skeleton active paragraph={{ rows: 6 }} /> : typeData.length === 0 ? (
            <div style={{ textAlign: 'center', color: C.textSec, padding: 48 }}>Tidak ada data</div>
          ) : (
            <RankedBar
              items={typeData}
              max={maxType}
              colorFn={(i) => BRAND_COLORS[i % BRAND_COLORS.length]}
            />
          )}
        </PanelCard>
      </div>

      {/* Bottom Row: Vendor + Recent */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 16, marginBottom: 20 }}>

        {/* Vendor Breakdown */}
        <PanelCard title="Top Vendor / Merk" subtitle="Distribusi jumlah perangkat per vendor">
          {isLoading ? <Skeleton active paragraph={{ rows: 5 }} /> : vendorData.length === 0 ? (
            <div style={{ textAlign: 'center', color: C.textSec, padding: 32 }}>Tidak ada data vendor</div>
          ) : (
            <RankedBar
              items={vendorData}
              max={maxVendor}
              colorFn={(i) => BRAND_COLORS[i % BRAND_COLORS.length]}
            />
          )}
        </PanelCard>

        {/* Recent Notebooks */}
        <PanelCard title="Aset Notebook Terbaru" subtitle="Klik aset untuk langsung membuka detail lengkapnya">
          {isLoading ? <Skeleton active paragraph={{ rows: 5 }} /> : recent.length === 0 ? (
            <div style={{ textAlign: 'center', color: C.textSec, padding: 32 }}>Belum ada aset</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {recent.map((act: any, i: number) => (
                <Tooltip key={act.id || i} title="Klik untuk membuka detail aset ini" placement="left">
                  <div
                    onClick={() => navigate(`/notebook-assets?id=${act.id}`)}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '10px 8px',
                      borderBottom: i < recent.length - 1 ? `1px solid ${C.border}` : 'none',
                      borderRadius: 8,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#f1f5f9'
                      e.currentTarget.style.transform = 'translateX(4px)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent'
                      e.currentTarget.style.transform = 'translateX(0)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                      <div style={{
                        width: 38, height: 38, borderRadius: 10,
                        background: meta.gradient,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 16, color: '#fff', flexShrink: 0,
                      }}>
                        {meta.icon}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: C.textPri, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 220 }}>
                          {act.device_type || '—'}
                        </div>
                        <div style={{ fontSize: 11, color: C.textMuted, fontFamily: 'monospace', marginTop: 1 }}>
                          {act.asset_no || act.serial_number || '—'}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, marginLeft: 12 }}>
                      <Tag style={{
                        background: `${STATUS_COLOR[act.status] ?? C.grey}15`,
                        color: STATUS_COLOR[act.status] ?? C.grey,
                        border: `1px solid ${STATUS_COLOR[act.status] ?? C.grey}40`,
                        borderRadius: 6, fontSize: 11, fontWeight: 600, margin: 0,
                      }}>{act.status}</Tag>
                      <div style={{ fontSize: 11, color: C.textMuted, whiteSpace: 'nowrap' }}>
                        <ClockCircleOutlined style={{ marginRight: 3 }} />
                        {dayjs(act.updated_at).format('DD MMM')}
                      </div>
                      <RightOutlined style={{ fontSize: 12, color: C.textMuted, marginLeft: 2 }} />
                    </div>
                  </div>
                </Tooltip>
              ))}
            </div>
          )}
        </PanelCard>
      </div>
    </>
  )
}
