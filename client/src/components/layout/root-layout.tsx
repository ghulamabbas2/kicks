import { Outlet } from 'react-router';

import { Toaster } from '@/components/ui/sonner';

import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

export function RootLayout(): React.JSX.Element {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
      <Toaster position="bottom-right" />
    </div>
  );
}
