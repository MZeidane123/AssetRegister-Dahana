import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Skeleton, Tag, Tooltip } from 'antd'
import { ClockCircleOutlined, WarningOutlined, FileTextOutlined, CalendarOutlined, RightOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { C, CATEGORY, STATUS_COLOR, StatCard, PanelCard } from './DashboardShared'

const PALETTE = ['#7c3aed', '#a78bfa', '#0891b2', '#1d39c4', '#16a34a', '#d97706', '#dc2626']

function DonutChart({ data, total, size = 160 }: { data: { label: string; value: number; color: string }[]; total: number; size?: number }) {
  const r = size / 2
  const stroke = size * 0.15
  const ri = r - stroke / 2
  const circ = 2 * Math.PI * ri
  let off = 0
  const segs = data.map((d) => {
    const pct = total > 0 ? d.value / total : 0
    const dash = pct * circ
    const seg = { ...d, dash, off }
    off += dash
    return seg
  })
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {segs.map((s, i) => (
          <circle key={i} cx={r} cy={r} r={ri} fill="none"
            stroke={s.color} strokeWidth={stroke}
            strokeDasharray={`${s.dash} ${circ - s.dash}`}
            strokeDashoffset={-s.off}
            style={{ transition: 'all .5s ease' }} />
        ))}
        {data.length === 0 && <circle cx={r} cy={r} r={ri} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />}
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

function RankedBar({ items, max, colorFn, formatValue }: {
  items: { label: string; value: number }[]; max: number
  colorFn?: (i: number, label: string) => string
  formatValue?: (v: number) => string
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {items.map((item, i) => {
        const pct = max > 0 ? Math.round((item.value / max) * 100) : 0
        const col = colorFn ? colorFn(i, item.label) : PALETTE[i % PALETTE.length]
        return (
          <div key={item.label} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span style={{ fontWeight: 600, color: C.textPri, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '75%' }}>{item.label}</span>
              <span style={{ fontWeight: 700, color: col }}>{formatValue ? formatValue(item.value) : item.value}</span>
            </div>
            <div style={{ height: 6, borderRadius: 3, background: '#f1f5f9', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${pct}%`, background: col, borderRadius: 3, transition: 'width .5s ease' }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

function RecentList({ items, renderName, renderSub, renderStatus, meta }: {
  items: any[]; renderName: (a: any) => string; renderSub: (a: any) => string
  renderStatus: (a: any) => string; meta: any
}) {
  const navigate = useNavigate()
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {items.map((act, i) => {
        const st = renderStatus(act)
        return (
          <Tooltip key={act.id || i} title="Klik untuk membuka detail lisensi ini" placement="left">
            <div
              onClick={() => navigate(`/license-assets?id=${act.id}`)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 8px',
                borderBottom: i < items.length - 1 ? `1px solid ${C.border}` : 'none',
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
                <div style={{ width: 38, height: 38, borderRadius: 10, background: meta.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: '#fff', flexShrink: 0 }}>
                  {meta.icon}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: C.textPri, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 220 }}>{renderName(act) || '—'}</div>
                  <div style={{ fontSize: 11, color: C.textMuted, fontFamily: 'monospace', marginTop: 1 }}>{renderSub(act) || '—'}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, marginLeft: 12 }}>
                <Tag style={{ background: `${STATUS_COLOR[st] ?? C.grey}15`, color: STATUS_COLOR[st] ?? C.grey, border: `1px solid ${STATUS_COLOR[st] ?? C.grey}40`, borderRadius: 6, fontSize: 11, fontWeight: 600, margin: 0 }}>{st}</Tag>
                <div style={{ fontSize: 11, color: C.textMuted, whiteSpace: 'nowrap' }}>
                  <ClockCircleOutlined style={{ marginRight: 3 }} />{dayjs(act.updated_at).format('DD MMM')}
                </div>
                <RightOutlined style={{ fontSize: 12, color: C.textMuted, marginLeft: 2 }} />
              </div>
            </div>
          </Tooltip>
        )
      })}
    </div>
  )
}

export function LicenseDashboard({ data, isLoading }: { data: any; isLoading: boolean }) {
  const navigate = useNavigate()
  const total = data?.totals?.license ?? 0
  const expiring = data?.expiring?.license ?? 0
  const meta = CATEGORY.license

  const statusData = useMemo(() => {
    if (!data?.status_distribution?.license) return []
    return Object.entries(data.status_distribution.license).map(([label, value]) => ({
      label, value: value as number, color: STATUS_COLOR[label] ?? C.grey,
    }))
  }, [data])

  const activeCount = useMemo(() => {
    const d = data?.status_distribution?.license as Record<string, number> | undefined
    if (!d) return 0
    return (d['Active'] ?? 0) + (d['active'] ?? 0) + (d['Aktif'] ?? 0)
  }, [data])

  const topSeats = useMemo(() => {
    const raw = data?.category_distribution?.license
    if (!raw || !Array.isArray(raw)) return []
    return raw.map((d: any) => ({ label: d.name || '—', value: Number(d.count) || 0 }))
      .sort((a: any, b: any) => b.value - a.value).slice(0, 7)
  }, [data])

  const vendorData = useMemo(() => {
    if (!data?.vendor_distribution?.license) return []
    return Object.entries(data.vendor_distribution.license)
      .map(([label, value]) => ({ label: label || 'Unknown', value: value as number }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 7)
  }, [data])

  const recent = data?.recent_assets?.license ?? []
  const maxSeats = topSeats[0]?.value ?? 1
  const maxVendor = vendorData[0]?.value ?? 1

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
          <div style={{ fontSize: 12, fontWeight: 600, opacity: .7, letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 8 }}>Lisensi Dashboard</div>
          <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1, letterSpacing: '-2px' }}>{isLoading ? '–' : total.toLocaleString()}</div>
          <div style={{ fontSize: 14, opacity: .7, marginTop: 8 }}>Total Lisensi Terdaftar</div>
          <div style={{ display: 'flex', gap: 16, marginTop: 20 }}>
            <div style={{ background: 'rgba(255,255,255,.13)', borderRadius: 12, padding: '10px 20px', backdropFilter: 'blur(8px)' }}>
              <div style={{ fontSize: 20, fontWeight: 800 }}>{isLoading ? '–' : activeCount}</div>
              <div style={{ fontSize: 11, opacity: .75, fontWeight: 600, marginTop: 2 }}>✓ Aktif</div>
            </div>
            <div
              onClick={() => navigate('/license-assets')}
              style={{
                background: expiring > 0 ? 'rgba(220,38,38,.28)' : 'rgba(255,255,255,.08)',
                borderRadius: 12,
                padding: '10px 20px',
                border: expiring > 0 ? '1px solid rgba(220,38,38,.5)' : '1px solid rgba(255,255,255,.1)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              title="Klik untuk membuka data Aset Lisensi"
            >
              <div style={{ fontSize: 20, fontWeight: 800 }}>{isLoading ? '–' : expiring}</div>
              <div style={{ fontSize: 11, opacity: .9, fontWeight: 600, marginTop: 2 }}>
                {expiring > 0 ? '⚠' : '✓'} Kedaluwarsa ≤90 Hari {expiring > 0 && '➔'}
              </div>
            </div>
          </div>
        </div>
        <FileTextOutlined style={{ fontSize: 100, opacity: .1, position: 'relative', zIndex: 1 }} />
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Lisensi" value={total} icon={meta.icon} gradient={meta.gradient} color={meta.color} loading={isLoading} />
        <StatCard label="Lisensi Aktif" value={activeCount} icon={<CalendarOutlined />} gradient={`linear-gradient(135deg, ${C.green} 0%, #4ade80 100%)`} color={C.green} loading={isLoading} />
        <div style={{ cursor: 'pointer' }} onClick={() => navigate('/license-assets')}>
          <StatCard label="Kedaluwarsa ≤90 Hari" value={expiring} icon={<WarningOutlined />} gradient={`linear-gradient(135deg, ${C.red} 0%, #fb923c 100%)`} color={C.red} loading={isLoading} />
        </div>
      </div>

      {/* Charts Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 16, marginBottom: 20 }}>
        <PanelCard title="Distribusi Status" subtitle="Komposisi status aset lisensi">
          {isLoading ? <Skeleton active paragraph={{ rows: 6 }} /> : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <DonutChart data={statusData} total={total} size={150} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {statusData.map((s) => {
                  const pct = total > 0 ? Math.round((s.value / total) * 100) : 0
                  return (
                    <div key={s.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                        <div style={{ width: 10, height: 10, borderRadius: 3, background: s.color, flexShrink: 0 }} />
                        <span style={{ fontSize: 12, fontWeight: 600, color: C.textPri, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.label}</span>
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

        <PanelCard title="Top Lisensi — Kapasitas Pengguna" subtitle="Berdasarkan jumlah seat terbanyak">
          {isLoading ? <Skeleton active paragraph={{ rows: 6 }} /> : topSeats.length === 0 ? (
            <div style={{ textAlign: 'center', color: C.textSec, padding: 48 }}>Tidak ada data lisensi</div>
          ) : (
            <RankedBar items={topSeats} max={maxSeats} colorFn={(i) => PALETTE[i % PALETTE.length]}
              formatValue={(v) => v.toLocaleString() + ' seat'} />
          )}
        </PanelCard>
      </div>

      {/* Charts Row 2: Vendor + Recent */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 16 }}>
        <PanelCard title="Top Vendor Lisensi" subtitle="Distribusi jumlah lisensi per vendor">
          {isLoading ? <Skeleton active paragraph={{ rows: 5 }} /> : vendorData.length === 0 ? (
            <div style={{ textAlign: 'center', color: C.textSec, padding: 32 }}>Tidak ada data vendor</div>
          ) : (
            <RankedBar
              items={vendorData}
              max={maxVendor}
              colorFn={(i) => PALETTE[i % PALETTE.length]}
            />
          )}
        </PanelCard>

        <PanelCard title="Aset Lisensi Terbaru" subtitle="Klik aset untuk langsung membuka detail lengkapnya">
          {isLoading ? <Skeleton active paragraph={{ rows: 4 }} /> : recent.length === 0 ? (
            <div style={{ textAlign: 'center', color: C.textSec, padding: 32 }}>Belum ada aset</div>
          ) : (
            <RecentList items={recent} meta={meta}
              renderName={(a) => a.software_name} renderSub={(a) => a.license_number}
              renderStatus={(a) => a.status} />
          )}
        </PanelCard>
      </div>
    </>
  )
}
