export interface NotificationData {
  title?: string
  message?: string
  type?: string
  asset_id?: number
  link?: string
  end_date?: string
}

export interface NotificationItem {
  id: string
  type: string
  title?: string
  message?: string
  read_at: string | null
  created_at: string
  data: NotificationData
}

export function getNotificationRoute(item: NotificationItem | { data?: NotificationData }): string | null {
  const data = item.data
  if (data?.link) return data.link
  const type = data?.type
  const assetId = data?.asset_id
  if (!assetId) return null

  switch (type) {
    case 'license_expiry':
    case 'license':
      return `/license-assets?id=${assetId}`
    case 'notebook_contract':
    case 'notebook':
      return `/notebook-assets?id=${assetId}`
    case 'maintenance_reminder':
    case 'maintenance_schedule':
    case 'maintenance':
    case 'physical_asset':
    case 'physical':
      return `/physical-assets?id=${assetId}`
    case 'software_asset':
    case 'software_app':
      return `/software-assets?id=${assetId}`
    case 'server_asset':
      return `/server-assets?id=${assetId}`
    default:
      return null
  }
}

export function getNotificationCategory(type?: string): { label: string; color: string } {
  switch (type) {
    case 'license_expiry':
    case 'license':
      return { label: 'Aset Lisensi', color: 'purple' }
    case 'notebook_contract':
    case 'notebook':
      return { label: 'Aset Notebook', color: 'blue' }
    case 'maintenance_reminder':
    case 'maintenance_schedule':
    case 'maintenance':
      return { label: 'Pemeliharaan', color: 'gold' }
    case 'software_asset':
    case 'software_app':
      return { label: 'Software/App', color: 'cyan' }
    case 'server_asset':
      return { label: 'Server', color: 'geekblue' }
    case 'physical_asset':
    case 'physical':
      return { label: 'Aset Fisik', color: 'green' }
    default:
      return { label: 'Notifikasi Aset', color: 'default' }
  }
}
