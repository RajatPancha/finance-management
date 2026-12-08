
import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';
import ToastContainer from '../common/ToastContainer.jsx';
import { useFinance } from '../../hooks/useFinance.js';

function getBackgroundClass(pathname) {
  if (pathname === '/income' || pathname === '/recurring-income') {
    return 'page-income';
  }

  if (pathname === '/expenses') {
    return 'page-expenses';
  }

  if (pathname === '/reports') {
    return 'page-reports';
  }

  return 'page-dashboard';
}

/** App shell: sidebar + header + the current page. */
export default function Layout() {
  const { settings, updateSettings, storageFailed } = useFinance();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the mobile menu and scroll to the top when changing pages.
  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className={`app-shell ${settings.sidebarCollapsed ? 'app-shell-collapsed' : ''}`}>
      <Sidebar
        collapsed={settings.sidebarCollapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={() =>
          updateSettings({ sidebarCollapsed: !settings.sidebarCollapsed })
        }
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className={`main-area ${getBackgroundClass(pathname)}`}>
        <Header onOpenMenu={() => setMobileOpen(true)} />

        {storageFailed && (
          <div className="banner banner-warning" role="alert">
            <AlertTriangle size={17} aria-hidden="true" />
            Your browser is blocking storage, so changes will not be saved after you close this page.
          </div>
        )}

        <main className="page">
          <Outlet />
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}
