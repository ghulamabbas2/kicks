import { Navigate, Route, Routes } from 'react-router';

import { RootLayout } from '@/components/layout/root-layout';
import { HomePage } from '@/pages/home';
import { ShopPage } from '@/pages/shop';

function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="shop" element={<ShopPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
