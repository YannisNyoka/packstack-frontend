import { Suspense, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useSuperAdminAuth } from '../superadmin/SuperAdminAuthContext.jsx';
import { PageLoadingFallback } from '../components/PageLoadingFallback.jsx';
import { RouteErrorBoundary } from '../components/RouteErrorBoundary.jsx';
import styles from './DashboardLayout.module.css';

const NAV_ITEMS = [
  { to: '/superadmin', label: 'Overview', end: true },
  { to: '/superadmin/tenants', label: 'Tenants' },
  { to: '/superadmin/plans', label: 'Plans' },
  { to: '/superadmin/site-content', label: 'Home page content' },
];

export function SuperAdminLayout() {
  const { admin, logout } = useSuperAdminAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    await logout();
    navigate('/superadmin/login', { replace: true });
  }

  return (
    <div className={styles.shell}>
      <header className={styles.mobileBar}>
        <button
          type="button"
          className={styles.menuButton}
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
        >
          <span />
          <span />
          <span />
        </button>
        <span className={styles.mobileBrand}>PackStack Admin</span>
      </header>

      {menuOpen && <div className={styles.backdrop} onClick={() => setMenuOpen(false)} />}

      <aside className={`${styles.sidebar} ${menuOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.brand}>PackStack Admin</div>
        <nav className={styles.nav}>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className={styles.account}>
          <span className={styles.accountEmail}>{admin?.email}</span>
          <button type="button" className="btn btn-sm" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </aside>
      <main className={styles.main}>
        <RouteErrorBoundary>
          <Suspense fallback={<PageLoadingFallback />}>
            <Outlet />
          </Suspense>
        </RouteErrorBoundary>
      </main>
    </div>
  );
}
