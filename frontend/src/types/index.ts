export interface User {
  id: number
  name: string
  email: string
  roles: Role[]
}

export interface Role {
  id: number
  name: string
}

export interface LoginResponse {
  user: User
  token: string
}

export interface ApiResponse<T> {
  data: T
  message?: string
}

export interface SubClassification {
  id: number
  category: string
  name: string
  description: string | null
}

export interface Brand {
  id: number
  name: string
}

export interface Location {
  id: number
  name: string
}

export interface Vendor {
  id: number
  name: string
}

export interface PhysicalAsset {
  id: number
  asset_name: string
  sub_classification_id: number
  sub_classification?: SubClassification
  operating_system: string | null
  os_version?: string | null
  activation_key?: string | null
  brand_id: number
  brand?: Brand
  model: string | null
  serial_number: string | null
  owner: string
  location_id: number
  location?: Location
  confidentiality: number
  integrity: number
  availability: number
  risk_level: 'Low' | 'Medium' | 'High'
  asset_no: string | null
  po_number?: string | null
  app_web_type?: string | null
  app_db_type?: string | null
  admin_user?: string | null
  admin_password?: string | null
  status: 'Active' | 'Maintenance' | 'Disposed' | 'Decommissioned'
  photo_url?: string | null
  
  // Server Specific Fields
  parent_id?: number | null
  parent?: PhysicalAsset
  children?: PhysicalAsset[]
  user_histories?: {
    id: number
    from_owner: string | null
    to_owner: string | null
    transfer_date: string
    remarks: string | null
  }[]
  is_virtual?: boolean
  hostname?: string | null
  management_ip?: string | null
  ip_public?: string | null
  port?: string | null
  ip_dist?: string | null
  is_checklist?: boolean
  status_backup_config?: string
  status_banner?: string
  status_ssh_telnet?: string
  datasheet_url?: string | null

  created_at: string
  updated_at: string
}

export interface LicenseAsset {
  id: number
  asset_no?: string | null
  software_name: string
  license_type: string | null
  vendor_id: number
  vendor?: Vendor
  license_number: string | null
  seat_count: number
  location: string | null
  status: string
  start_date: string | null
  end_date: string | null
  allocated_seats?: number
  available_seats?: number
  created_at: string
  updated_at: string
}

export interface AssetLicense {
  id: number
  license_asset_id: number
  license?: LicenseAsset
  asset_type: string
  asset_id: number
  assigned_date: string | null
  status: string
  notes: string | null
  created_at: string
  updated_at: string
}

export interface WhitelistAccount {
  id: number
  asset_type: string
  asset_id: number
  account_type: string
  account_name: string
  notes: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface VirtualMachine {
  id: number
  host_asset_id: number
  vm_name: string
  cpu_cores: number | null
  ram_gb: number | null
  storage_gb: number | null
  function_description: string | null
  operating_system: string | null
  os_version: string | null
  status: 'Running' | 'Stopped' | 'Suspended'
  notes: string | null
  created_at: string
  updated_at: string
}

export interface NotebookAsset {
  id: number
  device_type: string
  brand?: string | null
  processor?: string | null
  ram?: string | null
  storage?: string | null
  ms_office_type: string | null
  license_email: string | null
  asset_no: string | null
  serial_number: string | null
  user_name: string | null
  user_histories?: {
    id: number
    from_user_name: string | null
    to_user_name: string | null
    transfer_date: string
    remarks: string | null
  }[]
  activation_date: string | null
  mac_address: string | null
  vendor_id: number
  vendor?: Vendor
  contract_end_date: string | null
  status: 'Allocated' | 'PendingReturn' | 'Returned' | 'Active' | 'Inactive'
  photo_url?: string | null
  created_at: string
  updated_at: string
}

export type ServerAsset = PhysicalAsset

export interface SoftwareAppAsset {
  id: number
  asset_name: string
  ip_address: string | null
  sub_classification_id: number
  sub_classification?: SubClassification
  owner: string | null
  location_id: number
  location?: Location
  confidentiality: number
  integrity: number
  availability: number
  value: number
  asset_status: string
  asset_no: string | null
  last_update: string | null
  bpo: string | null
  tech_stack: string | null
  created_at: string
  updated_at: string
}

export interface MaintenanceSchedule {
  id: number
  asset_type: string
  asset_id: number
  maintenance_type: string
  description: string | null
  scheduled_date: string
  completed_date: string | null
  status: string
  assigned_to: string | null
}

export interface MaintenanceLog {
  id: number
  asset_type: string
  asset_id: number
  action: string
  notes: string | null
  cpu_usage?: number | null
  ram_usage?: number | null
  storage_usage?: number | null
  patching_status?: string | null
  performed_date: string
  performed_by: string | null
}

export interface AuditLog {
  id: number
  log_name: string | null
  description: string
  subject_type: string | null
  subject_id: number | null
  subject?: any
  event: string | null
  causer_id: number | null
  causer?: User
  properties: Record<string, unknown>
  created_at: string
  updated_at: string
}

export interface EmployeeAccountItem {
  account_type: string
  account_name: string
  is_active?: boolean
  notes?: string
}

export interface Employee {
  id: number
  nip?: string | null
  nik?: string | null
  name: string
  departement?: string | null
  divisi?: string | null
  unit?: string | null
  job_position?: string | null
  email?: string | null
  accounts?: EmployeeAccountItem[] | null
  vpn_account?: string | null
  spos_account?: string | null
  is_active: boolean
  phone?: string | null
  last_updated?: string | null
  created_at?: string
  updated_at?: string
}

export interface TechStackLog {
  id: number
  software_app_asset_id: number
  version_tag?: string | null
  category_type?: string | null
  description: string
  changed_by?: string | null
  action?: 'created' | 'updated' | 'deleted' | string
  old_value?: { category_type: string; tech_name: string; version?: string | null } | null
  new_value?: { category_type: string; tech_name: string; version?: string | null } | null
  created_at?: string
  updated_at?: string
}

export interface SoftwareTechStack {
  id: number
  software_app_asset_id: number
  category_type: string
  tech_name: string
  version?: string | null
  notes?: string | null
  created_at?: string
  updated_at?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

