import { Navigate, Route, Routes } from 'react-router';

import { RequireAdmin } from '@/components/auth/require-admin';
import { AdminLayout } from '@/components/layout/admin-layout';
import { RootLayout } from '@/components/layout/root-layout';
import { AboutPage } from '@/pages/about';
import { AdminDashboardPage } from '@/pages/admin-dashboard';
import { AdminOrderDetailPage } from '@/pages/admin-order-detail';
import { AdminOrdersPage } from '@/pages/admin-orders';
import { AdminProductsPage } from '@/pages/admin-products';
import { CartPage } from '@/pages/cart';
import { CheckoutPage } from '@/pages/checkout';
import { HomePage } from '@/pages/home';
import { LoginPage } from '@/pages/login';
import { OrderConfirmationPage } from '@/pages/order-confirmation';
import { OrderDetailPage } from '@/pages/order-detail';
import { OrdersPage } from '@/pages/orders';
import { ProductPage } from '@/pages/product';
import { ShopPage } from '@/pages/shop';
import { SignupPage } from '@/pages/signup';

function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="shop" element={<ShopPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="products/:slug" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="order/:id" element={<OrderConfirmationPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:id" element={<OrderDetailPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<SignupPage />} />

        <Route element={<RequireAdmin />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="orders/:id" element={<AdminOrderDetailPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
