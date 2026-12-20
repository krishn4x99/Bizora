import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { BusinessProvider } from '@/context/BusinessContext';
import { ToastProvider } from '@/context/ToastContext';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { SignupPage } from '@/pages/auth/SignupPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';

import { OverviewPage } from '@/pages/dashboard/OverviewPage';
import { BusinessesPage } from '@/pages/dashboard/BusinessesPage';
import { WebsiteBuilderPage } from '@/pages/dashboard/WebsiteBuilderPage';
import { QrMenuPage } from '@/pages/dashboard/QrMenuPage';
import { BookingsPage } from '@/pages/dashboard/BookingsPage';
import { CustomersPage } from '@/pages/dashboard/CustomersPage';
import { EnquiriesPage } from '@/pages/dashboard/EnquiriesPage';
import { InvoicesPage } from '@/pages/dashboard/InvoicesPage';
import { AnalyticsPage } from '@/pages/dashboard/AnalyticsPage';
import { SettingsPage } from '@/pages/dashboard/SettingsPage';

import { PublicWebsitePage } from '@/pages/public/PublicWebsitePage';
import { PublicMenuPage } from '@/pages/public/PublicMenuPage';

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BusinessProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Marketing & Auth */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Public Business Website & QR Menu */}
              <Route path="/site/:subdomain" element={<PublicWebsitePage />} />
              <Route path="/menu/:slug" element={<PublicMenuPage />} />

              {/* Authenticated Business Dashboard */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <OverviewPage />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/businesses"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <BusinessesPage />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/website"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <WebsiteBuilderPage />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/menu"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <QrMenuPage />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/bookings"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <BookingsPage />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/customers"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <CustomersPage />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/enquiries"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <EnquiriesPage />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/invoices"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <InvoicesPage />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/analytics"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <AnalyticsPage />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/settings"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <SettingsPage />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </BusinessProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
