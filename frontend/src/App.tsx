import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from '@/components/Layout/MainLayout'
import ProtectedRoute from '@/components/Layout/ProtectedRoute'
import AdminRoute from '@/components/Layout/AdminRoute'
import LoginPage from '@/pages/Auth/LoginPage'
import DashboardPage from '@/pages/Dashboard/DashboardPage'
import PhysicalAssetPage from '@/pages/PhysicalAsset/PhysicalAssetPage'
import LicenseAssetPage from '@/pages/LicenseAsset/LicenseAssetPage'
import NotebookAssetPage from '@/pages/NotebookAsset/NotebookAssetPage'
import SoftwareAppAssetPage from '@/pages/SoftwareAppAsset/SoftwareAppAssetPage'
import ServerAssetPage from '@/pages/ServerAsset/ServerAssetPage'
import AssetRegisterPage from '@/pages/AssetRegister/AssetRegisterPage'
import MasterDataPage from '@/pages/MasterData/MasterDataPage'
import UserManagementPage from '@/pages/UserManagement/UserManagementPage'
import AuditLogPage from '@/pages/AuditLog/AuditLogPage'
import NotificationPage from '@/pages/Notifications/NotificationPage'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/physical-assets" element={<PhysicalAssetPage />} />
          <Route path="/license-assets" element={<LicenseAssetPage />} />
          <Route path="/notebook-assets" element={<NotebookAssetPage />} />
          <Route path="/software-assets" element={<SoftwareAppAssetPage />} />

          <Route path="/asset-register" element={<AssetRegisterPage />} />
          <Route path="/master-data" element={<MasterDataPage />} />
          <Route path="/audit-log" element={<AuditLogPage />} />
          <Route path="/notifications" element={<NotificationPage />} />

          {/* Admin IT only routes */}
          <Route element={<AdminRoute />}>
            <Route path="/server-assets" element={<ServerAssetPage />} />
            <Route path="/users" element={<UserManagementPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  )
}

