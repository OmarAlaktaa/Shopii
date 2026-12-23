import { Outlet, createBrowserRouter } from 'react-router-dom'
import { RootLayout } from '../components/layout/RootLayout.jsx'
import { RequireAuth } from '../components/layout/RequireAuth.jsx'
import { RequirePermission } from '../components/layout/RequirePermission.jsx'
import { RouteErrorPage } from './RouteErrorPage.jsx'
import { HomePage } from '../pages/HomePage.jsx'
import { ProductsPage } from '../pages/ProductsPage.jsx'
import { ProductPage } from '../pages/ProductPage.jsx'
import { CartPage } from '../pages/CartPage.jsx'
import { CheckoutPage } from '../pages/CheckoutPage.jsx'
import { OrdersPage } from '../pages/OrdersPage.jsx'
import { OrderDetailPage } from '../pages/OrderDetailPage.jsx'
import { LoginPage } from '../pages/LoginPage.jsx'
import { RegisterPage } from '../pages/RegisterPage.jsx'
import { ProfilePage } from '../pages/ProfilePage.jsx'
import { CreditsPage } from '../pages/CreditsPage.jsx'
import { NotFoundPage } from '../pages/NotFoundPage.jsx'
import { AdminLayout } from '../pages/admin/AdminLayout.jsx'
import { AdminHomePage } from '../pages/admin/AdminHomePage.jsx'
import { AdminUsersPage } from '../pages/admin/AdminUsersPage.jsx'
import { AdminProductsPage } from '../pages/admin/AdminProductsPage.jsx'
import { AdminOrdersPage } from '../pages/admin/AdminOrdersPage.jsx'
import { PERMISSIONS } from '../utils/authorization.js'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'shop', element: <ProductsPage /> },
      { path: 'shop/:productId', element: <ProductPage /> },
      { path: 'credits', element: <CreditsPage /> },
      {
        element: (
          <RequireAuth>
            <Outlet />
          </RequireAuth>
        ),
        children: [
          { path: 'cart', element: <CartPage /> },
          { path: 'checkout', element: <CheckoutPage /> },
          { path: 'orders', element: <OrdersPage /> },
          { path: 'orders/:orderId', element: <OrderDetailPage /> },
          { path: 'profile', element: <ProfilePage /> },
          {
            path: 'admin',
            element: (
              <RequirePermission
                anyOf={[
                  PERMISSIONS.ManageUsers,
                  PERMISSIONS.ManageProducts,
                  PERMISSIONS.ViewAllOrders,
                ]}
              >
                <AdminLayout />
              </RequirePermission>
            ),
            children: [
              { index: true, element: <AdminHomePage /> },
              {
                path: 'users',
                element: (
                  <RequirePermission permission={PERMISSIONS.ManageUsers}>
                    <AdminUsersPage />
                  </RequirePermission>
                ),
              },
              {
                path: 'products',
                element: (
                  <RequirePermission permission={PERMISSIONS.ManageProducts}>
                    <AdminProductsPage />
                  </RequirePermission>
                ),
              },
              {
                path: 'orders',
                element: (
                  <RequirePermission permission={PERMISSIONS.ViewAllOrders}>
                    <AdminOrdersPage />
                  </RequirePermission>
                ),
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
