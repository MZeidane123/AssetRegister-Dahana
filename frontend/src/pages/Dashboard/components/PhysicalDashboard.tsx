import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Skeleton, Tag, Tooltip } from 'antd'
import { ClockCircleOutlined, HddOutlined, WarningOutlined, CheckCircleOutlined, RightOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { C, CATEGORY, STATUS_COLOR, STATUS_ICON, StatCard, PanelCard } from './DashboardShared'

const PALETTE = ['#006d75', '#0284c7', '#1d39c4', '#7c3aed', '#d4380d', '#16a34a', '#d97706']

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
            style={{ transition: 'all 0.5s ease' }} />
        ))}
        {data.length === 0 && <circle cx={r} cy={r} r={ri} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />}
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div style={{ fontSize: size * 0.19, fontWeight: 900, color: C.textPri, lineHeight: 1 }}>{total.toLocaleString()}</div>
        <div style={{ fontSize: size * 0.09, color: C.textSec, fontWeight: 600, marginTop: 3 }}>Total</div>
      </div>
    </div>
  )
}

function RankedBar({ items, max, colorFn }: {
  items: { label: string; value: number }[]
  max: number
  colorFn: (i: number, label: string) => string
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {items.map((item, idx) => {
        const pct = max > 0 ? (item.value / max) * 100 : 0
        const color = colorFn(idx, item.label)
        return (
          <div key={item.label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                {STATUS_ICON[item.label]
                  ? <span style={{ flexShrink: 0 }}>{STATUS_ICON[item.label]}</span>
                  : <div style={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0 }} />
                }
                <span style={{ fontSize: 12, fontWeight: 600, color: C.textPri, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 200 }}>{item.label}</span>
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color, marginLeft: 12, flexShrink: 0 }}>{item.value.toLocaleString()}</span>
            </div>
            <div style={{ height: 7, borderRadius: 99, background: '#f1f5f9', overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', borderRadius: 99, background: color, transition: 'width 0.8s cubic-bezier(.4,0,.2,1)' }} />
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function PhysicalDashboard({ data, isLoading }: { data: any; isLoading: boolean }) {
  const navigate = useNavigate()
  const total = data?.totals?.physical ?? 0
  const meta = CATEGORY.physical

  const statusData = useMemo(() => {
    if (!data?.status_distribution?.physical) return []
    return Object.entries(data.status_distribution.physical).map(([label, value]) => ({
      label, value: value as number, color: STATUS_COLOR[label] ?? C.grey,
    }))
  }, [data])

  const activeCount = useMemo(() => {
    const d = data?.status_distribution?.physical as Record<string, number> | undefined
    if (!d) return 0
    return (d['Active'] ?? 0) + (d['active'] ?? 0)
  }, [data])

  const subClassData = useMemo(() => {
    const raw = data?.category_distribution?.physical
    if (!raw) return []
    return Object.entries(raw).map(([label, value]) => ({
      label, value: value as number
    })).sort((a, b) => b.value - a.value).slice(0, 7)
  }, [data])

  const vendorData = useMemo(() => {
    if (!data?.vendor_distribution?.physical) return []
    return Object.entries(data.vendor_distribution.physical)
      .map(([label, value]) => ({ label: label || 'Unknown', value: value as number }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 7)
  }, [data])

  const recent = data?.recent_assets?.physical ?? []
  const maxSubClass = subClassData[0]?.value ?? 1
  const maxVendor = vendorData[0]?.value ?? 1

  const highRisk = (data?.risk_distribution?.physical?.['High'] as number) ?? 0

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
          <div style={{ fontSize: 12, fontWeight: 600, opacity: .7, letterSpacing: '.1em', textTransform: 'uppercase', marginBottom: 8 }}>Aset Physical Dashboard</div>
          <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1, letterSpacing: '-2px' }}>{isLoading ? '–' : total.toLocaleString()}</div>
          <div style={{ fontSize: 14, opacity: .7, marginTop: 8 }}>Total Aset Fisik Terdaftar</div>
          <div style={{ display: 'flex', gap: 16, marginTop: 20 }}>
            <div style={{ background: 'rgba(255,255,255,.13)', borderRadius: 12, padding: '10px 20px', backdropFilter: 'blur(8px)' }}>
              <div style={{ fontSize: 20, fontWeight: 800 }}>{isLoading ? '–' : activeCount}</div>
              <div style={{ fontSize: 11, opacity: .75, fontWeight: 600, marginTop: 2 }}>✓ Aktif</div>
            </div>
            {highRisk > 0 && (
              <div style={{ background: 'rgba(220,38,38,.22)', borderRadius: 12, padding: '10px 20px', border: '1px solid rgba(220,38,38,.4)' }}>
                <div style={{ fontSize: 20, fontWeight: 800 }}>{highRisk}</div>
                <div style={{ fontSize: 11, opacity: .8, fontWeight: 600, marginTop: 2 }}>⚠ Risiko Tinggi</div>
              </div>
            )}
          </div>
        </div>
        <HddOutlined style={{ fontSize: 100, opacity: .1, position: 'relative', zIndex: 1 }} />
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Aset Fisik" value={total} icon={meta.icon} gradient={meta.gradient} color={meta.color} loading={isLoading} />
        <StatCard label="Aset Aktif" value={activeCount} icon={<CheckCircleOutlined />} gradient={`linear-gradient(135deg, ${C.green} 0%, #4ade80 100%)`} color={C.green} loading={isLoading} />
        <StatCard label="Sub Klasifikasi" value={subClassData.length} icon={<HddOutlined />} gradient={`linear-gradient(135deg, ${C.teal} 0%, ${C.tealLight} 100%)`} color={C.teal} loading={isLoading} />
        <StatCard label="Risiko Tinggi" value={highRisk} icon={<WarningOutlined />} gradient={`linear-gradient(135deg, ${C.red} 0%, #fb923c 100%)`} color={C.red} loading={isLoading} />
      </div>

      {/* Charts Row 1: Status Donut + Sub Klasifikasi */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 16, marginBottom: 20 }}>
        <PanelCard title="Distribusi Status" subtitle="Komposisi status aset fisik">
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

        <PanelCard title="Distribusi Sub Klasifikasi" subtitle="Berdasarkan sub kategori / jenis perangkat fisik">
          {isLoading ? <Skeleton active paragraph={{ rows: 6 }} /> : subClassData.length === 0 ? (
            <div style={{ textAlign: 'center', color: C.textSec, padding: 48 }}>Tidak ada data sub klasifikasi</div>
          ) : (
            <RankedBar
              items={subClassData}
              max={maxSubClass}
              colorFn={(i) => PALETTE[i % PALETTE.length]}
            />
          )}
        </PanelCard>
      </div>

      {/* Charts Row 2: Vendor + Recent */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 16 }}>
        <PanelCard title="Top Vendor / Merek" subtitle="Distribusi jumlah aset per merek">
          {isLoading ? <Skeleton active paragraph={{ rows: 5 }} /> : vendorData.length === 0 ? (
            <div style={{ textAlign: 'center', color: C.textSec, padding: 32 }}>Tidak ada data vendor</div>
          ) : (
            <RankedBar items={vendorData} max={maxVendor} colorFn={(i) => PALETTE[i % PALETTE.length]} />
          )}
        </PanelCard>

        <PanelCard title="Aset Fisik Terbaru" subtitle="Klik aset untuk langsung membuka detail lengkapnya">
          {isLoading ? <Skeleton active paragraph={{ rows: 5 }} /> : recent.length === 0 ? (
            <div style={{ textAlign: 'center', color: C.textSec, padding: 32 }}>Belum ada aset</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {recent.map((act: any, i: number) => (
                <Tooltip key={act.id || i} title="Klik untuk membuka detail aset ini" placement="left">
                  <div
                    onClick={() => navigate(`/physical-assets?id=${act.id}`)}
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
                          {act.asset_name || '—'}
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
