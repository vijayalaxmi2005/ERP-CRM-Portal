import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/lib/auth';
import { ThemeProvider } from '@/lib/theme';
import { initDB } from '@/lib/db';
import { AppShell } from '@/components/layout/AppShell';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { CustomersPage } from '@/pages/CustomersPage';
import { CustomerProfilePage } from '@/pages/CustomerProfilePage';
import { ProductsPage } from '@/pages/ProductsPage';
import { InventoryPage } from '@/pages/InventoryPage';
import { MovementsPage } from '@/pages/MovementsPage';
import { ChallansPage } from '@/pages/ChallansPage';
import { InvoicesPage } from '@/pages/InvoicesPage';
import { FollowUpsPage } from '@/pages/FollowUpsPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { UsersPage } from '@/pages/UsersPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

initDB();

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" richColors closeButton />
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route element={<AppShell />}>
              <Route path="/" element={<ProtectedRoute page="dashboard"><DashboardPage /></ProtectedRoute>} />
              <Route path="/customers" element={<ProtectedRoute page="customers"><CustomersPage /></ProtectedRoute>} />
              <Route path="/customers/:id" element={<ProtectedRoute page="customers"><CustomerProfilePage /></ProtectedRoute>} />
              <Route path="/products" element={<ProtectedRoute page="products"><ProductsPage /></ProtectedRoute>} />
              <Route path="/inventory" element={<ProtectedRoute page="inventory"><InventoryPage /></ProtectedRoute>} />
              <Route path="/movements" element={<ProtectedRoute page="movements"><MovementsPage /></ProtectedRoute>} />
              <Route path="/challans" element={<ProtectedRoute page="challans"><ChallansPage /></ProtectedRoute>} />
              <Route path="/invoices" element={<ProtectedRoute page="invoices"><InvoicesPage /></ProtectedRoute>} />
              <Route path="/followups" element={<ProtectedRoute page="followups"><FollowUpsPage /></ProtectedRoute>} />
              <Route path="/reports" element={<ProtectedRoute page="reports"><ReportsPage /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute page="settings"><SettingsPage /></ProtectedRoute>} />
              <Route path="/users" element={<ProtectedRoute page="users"><UsersPage /></ProtectedRoute>} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
