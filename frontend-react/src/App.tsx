import { Route, Routes, Navigate } from 'react-router-dom'
import './App.css'

// Auth
import { LoginPage } from './features/auth/pages/LoginPage'
import { RegisterPage } from './features/auth/pages/RegisterPage'

// Layout & Protected Route
import { MainLayout } from './layouts/MainLayout'
import { ProtectedRoute } from './components/ProtectedRoute'

// Dashboard
import { ManagerDashboard } from './features/dashboard/pages/ManagerDashboard'
import { SenderDashboard } from './features/dashboard/pages/SenderDashboard'
import { CourierDashboard } from './features/dashboard/pages/CourierDashboard'
import { DashboardRedirect } from './features/dashboard/components/DashboardRedirect'

// Deliveries
import { DeliveryList } from './features/deliveries/pages/DeliveryList'
import { DeliveryDetail } from './features/deliveries/pages/DeliveryDetail'
import { CreateDelivery } from './features/deliveries/pages/CreateDelivery'
import { MyDeliveries } from './features/deliveries/pages/MyDeliveries'

// Clients & Couriers
import { ClientList } from './features/clients/pages/ClientList'
import { CourierList } from './features/couriers/pages/CourierList'

// Zones & Products
import { ZoneList } from './features/zones/pages/ZoneList'
import { MyProducts } from './features/products/pages/MyProducts'

// Tracking (Public)
import { TrackingPage } from './features/tracking/pages/TrackingPage'

function App() {
  return (
    <div className="App">
      <Routes>
=        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/tracking" element={<TrackingPage />} />
        <Route path="/tracking/:trackingNumber" element={<TrackingPage />} />

=        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardRedirect />} />
          <Route path="dashboard" element={<DashboardRedirect />} />
          <Route path="dashboard/manager" element={<ManagerDashboard />} />
          <Route path="dashboard/sender" element={<SenderDashboard />} />
          <Route path="dashboard/courier" element={<CourierDashboard />} />

          <Route path="deliveries" element={<DeliveryList />} />
          <Route path="deliveries/new" element={
            <ProtectedRoute excludedRoles={["COURIER"]}>
              <CreateDelivery />
            </ProtectedRoute>
          } />
          <Route path="deliveries/my-deliveries" element={<MyDeliveries />} />
          <Route path="deliveries/:id" element={<DeliveryDetail />} />

          <Route path="clients" element={<ClientList />} />

          <Route path="couriers" element={<CourierList />} />

          <Route path="zones" element={<ZoneList />} />

          <Route path="products/my-products" element={<MyProducts />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </div>
  )
}

export default App
