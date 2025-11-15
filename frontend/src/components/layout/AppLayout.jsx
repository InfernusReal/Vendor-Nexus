import { Outlet } from 'react-router-dom';
import { AppSidebar } from './AppSidebar';

export const AppLayout = () => (
  <div className="relative z-20 flex min-h-[calc(100vh-7rem)]">
    <AppSidebar />
    <main className="flex-1 px-4 lg:px-10 py-8">
      <Outlet />
    </main>
  </div>
);
