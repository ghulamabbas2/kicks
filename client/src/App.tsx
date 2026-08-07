import { Navigate, Route, Routes } from 'react-router';

import { RootLayout } from '@/components/layout/root-layout';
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
        <Route path="products/:slug" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="order/:id" element={<OrderConfirmationPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="orders/:id" element={<OrderDetailPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<SignupPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
