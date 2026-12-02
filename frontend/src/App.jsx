import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './context/ToastContext'
import MainLayout from './layouts/MainLayout'
import { ProtectedRoute } from './components/ProtectedRoute'

import HomePage from './pages/HomePage'
import FeaturesPage from './pages/FeaturesPage'
import DealsPage from './pages/DealsPage'
import CouponsPage from './pages/CouponsPage'
import PriceDropsPage from './pages/PriceDropsPage'
import PriceTrackerPage from './pages/PriceTrackerPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import CategoryPage from './pages/CategoryPage'
import StoresPage from './pages/StoresPage'
import FaqPage from './pages/FaqPage'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import LegalPage from './pages/LegalPage'

import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'

import UserDashboardPage from './pages/UserDashboardPage'
import WishlistPage from './pages/WishlistPage'
import AlertsPage from './pages/AlertsPage'
import ProfilePage from './pages/ProfilePage'
import NotificationsPage from './pages/NotificationsPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'

function PublicShell({ children }) {
  return <MainLayout>{children}</MainLayout>
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Website */}
              <Route path="/" element={<PublicShell><HomePage /></PublicShell>} />
              <Route path="/features" element={<PublicShell><FeaturesPage /></PublicShell>} />
              <Route path="/deals" element={<PublicShell><DealsPage /></PublicShell>} />
              <Route path="/coupons" element={<PublicShell><CouponsPage /></PublicShell>} />
              <Route path="/price-drops" element={<PublicShell><PriceDropsPage /></PublicShell>} />
              <Route path="/price-tracker" element={<PublicShell><PriceTrackerPage /></PublicShell>} />
              <Route path="/product/:slug" element={<PublicShell><ProductDetailsPage /></PublicShell>} />
              <Route path="/category/:slug" element={<PublicShell><CategoryPage /></PublicShell>} />
              <Route path="/stores" element={<PublicShell><StoresPage /></PublicShell>} />
              <Route path="/stores/:slug" element={<PublicShell><StoresPage /></PublicShell>} />
              <Route path="/faq" element={<PublicShell><FaqPage /></PublicShell>} />
              <Route path="/about" element={<PublicShell><AboutPage /></PublicShell>} />
              <Route path="/contact" element={<PublicShell><ContactPage /></PublicShell>} />

              <Route
                path="/privacy-policy"
                element={
                  <PublicShell>
                    <LegalPage
                      title="Privacy Policy"
                      content={[
                        'SmartShop collects only the information needed to deliver price history tracking, wishlist syncing, and price-drop alerts.',
                        'We never sell personal email addresses or browsing data to third parties. Authentication uses encrypted Laravel Sanctum tokens.',
                      ]}
                    />
                  </PublicShell>
                }
              />
              <Route
                path="/terms"
                element={
                  <PublicShell>
                    <LegalPage
                      title="Terms & Conditions"
                      content={[
                        'SmartShop provides historical price analytics, deal discovery, and coupon verification tools on an informational basis.',
                        'Final checkout prices, taxes, and availability are determined solely by the destination retailer at purchase time.',
                      ]}
                    />
                  </PublicShell>
                }
              />
              <Route
                path="/disclaimer"
                element={
                  <PublicShell>
                    <LegalPage
                      title="Disclaimer"
                      content={[
                        'When external retailer API credentials are not configured, SmartShop displays clearly labelled Demo Adapter records for evaluation.',
                        'Always confirm the final price and coupon eligibility on the retailer checkout page.',
                      ]}
                    />
                  </PublicShell>
                }
              />
              <Route
                path="/affiliate-disclosure"
                element={
                  <PublicShell>
                    <LegalPage
                      title="Affiliate Disclosure"
                      content={[
                        'SmartShop participates in authorized retailer affiliate programs. When you click a Get Deal or Buy Now link, we may earn a small referral commission at no additional cost to you.',
                      ]}
                    />
                  </PublicShell>
                }
              />

              {/* Auth */}
              <Route path="/login" element={<PublicShell><LoginPage /></PublicShell>} />
              <Route path="/register" element={<PublicShell><RegisterPage /></PublicShell>} />
              <Route path="/forgot-password" element={<PublicShell><ForgotPasswordPage /></PublicShell>} />

              {/* User Dashboard */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <PublicShell><UserDashboardPage /></PublicShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/wishlist"
                element={
                  <ProtectedRoute>
                    <PublicShell><WishlistPage /></PublicShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/alerts"
                element={
                  <ProtectedRoute>
                    <PublicShell><AlertsPage /></PublicShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <PublicShell><ProfilePage /></PublicShell>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute>
                    <PublicShell><NotificationsPage /></PublicShell>
                  </ProtectedRoute>
                }
              />

              {/* Separate Admin Panel */}
              <Route
                path="/admin/*"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
