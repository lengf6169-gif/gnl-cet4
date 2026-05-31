import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import ErrorBoundary from './ErrorBoundary';

export default function Layout() {
  return (
    <div className="flex h-screen bg-brand-navy bg-grid">
      <Sidebar />
      <div className="flex-1 flex flex-col md:ml-[220px]">
        <TopBar />
        <main className="flex-1 overflow-y-auto pt-14 md:pt-16 p-3 md:p-6 pb-20 md:pb-6">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
