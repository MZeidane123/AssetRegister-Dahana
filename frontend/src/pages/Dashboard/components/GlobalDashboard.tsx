import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Skeleton, Tag, Progress, Tooltip, Button } from 'antd'
import { ClockCircleOutlined, RiseOutlined, RightOutlined, HistoryOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { C, CATEGORY, STATUS_ICON, STATUS_COLOR, StatCard, PanelCard } from './DashboardShared'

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

export function GlobalDashboard({ data, isLoading }: { data: any; isLoading: boolean }) {
  const navigate = useNavigate()

  const totals = {
    physical:    data?.totals?.physical    ?? 0,
    license:     data?.totals?.license     ?? 0,
    notebook:    data?.totals?.notebook    ?? 0,
    software:    data?.totals?.software    ?? 0,
    grand_total: data?.totals?.grand_total ?? 0,
  }

  const pieData = useMemo(() => [
    { label: 'Physical', value: totals.physical,  color: C.teal },
    { label: 'Notebook', value: totals.notebook,  color: C.blue },
    { label: 'Lisensi',  value: totals.license,   color: C.purple },
    { label: 'Software', value: totals.software,  color: C.orange },
  ].filter(d => d.value > 0), [totals])

  // Aggregate all statuses across categories
  const globalStatus = useMemo(() => {
    if (!data?.status_distribution) return []
    const agg: Record<string, number> = {}
    Object.values(data.status_distribution).forEach(catObj => {
      Object.entries(catObj as Record<string, number>).forEach(([status, count]) => {
        const s = status.charAt(0).toUpperCase() + status.slice(1).toLowerCase() // Normalize
        agg[s] = (agg[s] || 0) + count
      })
    })
    return Object.entries(agg)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)
  }, [data?.status_distribution])

  const recentActivities = useMemo(() => {
    if (!data?.recent_assets) return []
    const list: { id: number; name: string; code: string; status: string; date: string; type: string; url: string }[] = []
    data.recent_assets.physical?.forEach((a: any) => {
      const isServer = a.sub_classification?.name?.toLowerCase().includes('server')
      list.push({
        id: a.id,
        name: a.asset_name,
        code: a.asset_no,
        status: a.status,
        date: a.updated_at,
        type: isServer ? 'server' : 'physical',
        url: isServer ? `/server-assets?id=${a.id}` : `/physical-assets?id=${a.id}`,
      })
    })
    data.recent_assets.license?.forEach((a: any) =>
      list.push({
        id: a.id,
        name: a.software_name,
        code: a.license_number,
        status: a.status,
        date: a.updated_at,
        type: 'license',
        url: `/license-assets?id=${a.id}`,
      }))
    data.recent_assets.notebook?.forEach((a: any) =>
      list.push({
        id: a.id,
        name: a.device_type,
        code: a.asset_no,
        status: a.status,
        date: a.updated_at,
        type: 'notebook',
        url: `/notebook-assets?id=${a.id}`,
      }))
    data.recent_assets.software?.forEach((a: any) =>
      list.push({
        id: a.id,
        name: a.asset_name,
        code: a.asset_no,
        status: a.asset_status,
        date: a.updated_at,
        type: 'software',
        url: `/software-assets?id=${a.id}`,
      }))
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 8)
  }, [data?.recent_assets])

  const riskItems = useMemo(() => {
    if (!data?.risk_distribution?.physical) return []
    const entries = Object.entries(data.risk_distribution.physical).map(([level, count]) => ({
      level, count: count as number,
    }))
    const total = entries.reduce((s, r) => s + r.count, 0)
    return entries.map(r => ({ ...r, pct: total > 0 ? Math.round((r.count / total) * 100) : 0 }))
  }, [data?.risk_distribution])
  const topRisk = riskItems.reduce((m, r) => r.count > m.count ? r : m, { level: '—', count: 0, pct: 0 })

  const physicalVendorData = useMemo(() => {
    if (!data?.vendor_distribution?.physical) return []
    return Object.entries(data.vendor_distribution.physical)
      .map(([label, value]) => ({ label: label || 'Unknown', value: value as number }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6) // Top 6
  }, [data?.vendor_distribution])

  const serverInsights = data?.server_insights || { total_physical_servers: 0, total_vms: 0, os_distribution: {} }
  const osDistributionData = useMemo(() => {
    if (!serverInsights.os_distribution) return []
    return Object.entries(serverInsights.os_distribution)
      .map(([os, count]) => ({ os, count: count as number }))
      .sort((a, b) => b.count - a.count)
  }, [serverInsights.os_distribution])

  const maxStatus = globalStatus[0]?.value ?? 1
  const maxVendor = physicalVendorData[0]?.value ?? 1

  return (
    <>
      <div style={{
        background: `linear-gradient(135deg, #004d55 0%, ${C.teal} 55%, ${C.tealLight} 100%)`,
        borderRadius: 20, padding: '28px 36px', marginBottom: 24,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        color: '#fff', position: 'relative', overflow: 'hidden',
        boxShadow: '0 12px 30px -10px rgba(0,77,85,0.45)',
      }}>
        <div style={{ position: 'absolute', right: -40, top: -40, width: 220, height: 220, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', right: 120, bottom: -60, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.04)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.1em', opacity: .8, textTransform: 'uppercase', marginBottom: 8 }}>
            Total Keseluruhan Aset
          </div>
          {isLoading ? <Skeleton.Button active size="large" style={{ width: 100, height: 52 }} /> : (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
              <span style={{ fontSize: 52, fontWeight: 900, lineHeight: 1, letterSpacing: '-2px' }}>
                {totals.grand_total.toLocaleString()}
              </span>
              <span style={{ fontSize: 14, opacity: .85, fontWeight: 600 }}>
                <RiseOutlined style={{ marginRight: 4 }} /> dari 4 kategori
              </span>
            </div>
          )}
        </div>

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', gap: 16 }}>
          {(['physical', 'notebook', 'license', 'software'] as const).map(k => (
            <div key={k} style={{ background: 'rgba(255,255,255,.12)', borderRadius: 12, padding: '10px 16px', textAlign: 'center', minWidth: 72, backdropFilter: 'blur(4px)' }}>
              <div style={{ fontSize: 20, marginBottom: 2 }}>{CATEGORY[k].icon}</div>
              {isLoading ? <Skeleton.Button active size="small" style={{ width: 40, height: 20 }} /> : <div style={{ fontSize: 20, fontWeight: 800 }}>{totals[k]}</div>}
              <div style={{ fontSize: 10, opacity: .7, marginTop: 2, fontWeight: 600 }}>{k.charAt(0).toUpperCase() + k.slice(1)}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {(['physical', 'notebook', 'license', 'software'] as const).map(k => (
          <StatCard key={k} label={CATEGORY[k].label} value={totals[k]} icon={CATEGORY[k].icon} gradient={CATEGORY[k].gradient} color={CATEGORY[k].color} path={CATEGORY[k].path} loading={isLoading} />
        ))}
      </div>

      {/* Row 1: Category Pie + Global Status Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 16, marginBottom: 24 }}>
        <PanelCard title="Komposisi Aset" subtitle="Distribusi per kategori">
          {isLoading ? <Skeleton active paragraph={{ rows: 6 }} /> : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <DonutChart data={pieData} total={totals.grand_total} size={150} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {pieData.map((s) => {
                  const pct = totals.grand_total > 0 ? Math.round((s.value / totals.grand_total) * 100) : 0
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
        
        <PanelCard title="Distribusi Status (Keseluruhan)" subtitle="Agregasi dari seluruh kategori aset">
          {isLoading || globalStatus.length === 0 ? <Skeleton active paragraph={{ rows: 6 }} /> : (
            <RankedBar items={globalStatus} max={maxStatus} colorFn={(_, label) => STATUS_COLOR[label] ?? C.grey} />
          )}
        </PanelCard>
      </div>

      {/* Row 2: Vendor + Server Insight */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 16, marginBottom: 24 }}>
        <PanelCard title="Top Brand / Merek Aset Fisik" subtitle="Distribusi perangkat hardware berdasarkan pabrikan terdaftar (Aset Physical)">
          {isLoading || physicalVendorData.length === 0 ? <Skeleton active paragraph={{ rows: 6 }} /> : (
            <RankedBar items={physicalVendorData} max={maxVendor} colorFn={() => C.teal} />
          )}
        </PanelCard>
        
        <PanelCard title="Insight Server" subtitle="Fokus Infrastruktur Server & VM">
          {isLoading ? <Skeleton active paragraph={{ rows: 6 }} /> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, height: 260 }}>
               <div style={{ display: 'flex', gap: 12 }}>
                  <div style={{ flex: 1, background: '#f8fafc', padding: '16px', borderRadius: 12, textAlign: 'center', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: 12, color: C.textSec, fontWeight: 600 }}>Physical Server</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: C.blue, marginTop: 4 }}>{serverInsights.total_physical_servers}</div>
                  </div>
                  <div style={{ flex: 1, background: '#f8fafc', padding: '16px', borderRadius: 12, textAlign: 'center', border: '1px solid #e2e8f0' }}>
                    <div style={{ fontSize: 12, color: C.textSec, fontWeight: 600 }}>Virtual Machine</div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: C.purple, marginTop: 4 }}>{serverInsights.total_vms}</div>
                  </div>
               </div>
               <div style={{ flex: 1, overflowY: 'auto' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.textSec, marginBottom: 8 }}>Distribusi OS (Server)</div>
                  {osDistributionData.length === 0 ? <div style={{ fontSize: 12, color: C.textMuted }}>Tidak ada data OS</div> : 
                    osDistributionData.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 13, color: C.textPri, fontWeight: 600 }}>{item.os}</span>
                        <Tag color="cyan" style={{ margin: 0, borderRadius: 12, fontWeight: 700 }}>{item.count}</Tag>
                      </div>
                    ))
                  }
               </div>
            </div>
          )}
        </PanelCard>
      </div>

      {/* Row 3: Recent + Risk */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16 }}>
        <PanelCard
          title="Aktivitas Terbaru"
          subtitle="Klik aset untuk langsung membuka detail lengkapnya"
          extra={
            <Button
              type="link"
              size="small"
              icon={<HistoryOutlined />}
              onClick={() => navigate('/audit-log')}
              style={{
                fontWeight: 600,
                fontSize: 12,
                color: C.teal,
                padding: '0 4px',
              }}
            >
              Semua Log ➔
            </Button>
          }
        >
          {isLoading ? <Skeleton active paragraph={{ rows: 6 }} /> : recentActivities.length === 0 ? <div style={{ textAlign: 'center', color: C.textSec, padding: 32 }}>Belum ada aktivitas</div> : (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {recentActivities.map((act, i) => {
                const meta = CATEGORY[act.type as keyof typeof CATEGORY]
                const st = act.status
                return (
                  <Tooltip key={i} title="Klik untuk membuka detail aset ini" placement="left">
                    <div
                      onClick={() => navigate(act.url)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 10px',
                        borderBottom: i < recentActivities.length - 1 ? `1px solid ${C.border}` : 'none',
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
                        <div style={{ width: 38, height: 38, borderRadius: 10, background: meta?.gradient ?? '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: '#fff', flexShrink: 0 }}>
                          {meta?.icon}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 600, color: C.textPri, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 260 }}>{act.name || '—'}</div>
                          <div style={{ fontSize: 11, color: C.textMuted, fontFamily: 'monospace', marginTop: 1 }}>{act.code || '—'}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, marginLeft: 12 }}>
                        <Tag style={{ background: `${STATUS_COLOR[st] ?? C.grey}15`, color: STATUS_COLOR[st] ?? C.grey, border: `1px solid ${STATUS_COLOR[st] ?? C.grey}40`, borderRadius: 6, fontSize: 11, fontWeight: 600, margin: 0 }}>{st}</Tag>
                        <div style={{ fontSize: 11, color: C.textMuted, whiteSpace: 'nowrap' }}><ClockCircleOutlined style={{ marginRight: 3 }} /> {dayjs(act.date).format('DD/MM')}</div>
                        <RightOutlined style={{ fontSize: 12, color: C.textMuted, marginLeft: 4 }} />
                      </div>
                    </div>
                  </Tooltip>
                )
              })}
            </div>
          )}
        </PanelCard>

        <PanelCard title="Tingkat Risiko Keamanan" subtitle="Klasifikasi Kerahasiaan & Keamanan Data (CIA)">
          {isLoading ? <Skeleton active paragraph={{ rows: 5 }} /> : riskItems.length === 0 ? <div style={{ textAlign: 'center', color: C.textSec, padding: 32 }}>Tidak ada data risiko</div> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {riskItems.map(({ level, count, pct }) => {
                const col = STATUS_COLOR[level] ?? C.grey
                return (
                  <div key={level}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>{STATUS_ICON[level]} <span style={{ fontSize: 13, fontWeight: 600, color: C.textPri }}>{level}</span></div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span style={{ fontSize: 13, fontWeight: 700, color: col }}>{count}</span><span style={{ fontSize: 11, color: C.textMuted }}>({pct}%)</span></div>
                    </div>
                    <Progress percent={pct} showInfo={false} strokeColor={col} trailColor="#f1f5f9" strokeWidth={8} style={{ margin: 0 }} />
                  </div>
                )
              })}
              {topRisk.count > 0 && (
                <div style={{ marginTop: 8, padding: '14px 16px', background: `${STATUS_COLOR[topRisk.level] ?? C.grey}0e`, border: `1px solid ${STATUS_COLOR[topRisk.level] ?? C.grey}33`, borderRadius: 12 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: C.textPri, marginBottom: 3 }}>{STATUS_ICON[topRisk.level]} Kategori Terbanyak: {topRisk.level}</div>
                  <div style={{ fontSize: 12, color: C.textSec, lineHeight: 1.6 }}>{topRisk.count} aset ({topRisk.pct}%) memiliki klasifikasi kerahasiaan <strong>{topRisk.level}</strong>.</div>
                </div>
              )}
            </div>
          )}
        </PanelCard>
      </div>
    </>
  )
}
