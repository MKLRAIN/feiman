// src/components/Layout.jsx
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Layout() {
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const styles = {
    nav: {
      backgroundColor: 'var(--bg-card)',
      padding: '0 2rem',
      height: '64px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: '1px solid var(--border-color)',
      boxShadow: 'var(--shadow-sm)',
      position: 'sticky',
      top: 0,
      zIndex: 10,
    },
    leftNav: {
      display: 'flex',
      alignItems: 'center',
      gap: '2rem',
    },
    logo: {
      color: 'var(--text-primary)',
      textDecoration: 'none',
      fontWeight: 'bold',
      fontSize: '1.25rem',
    },
    navLinks: {
      display: 'flex',
      gap: '1.5rem',
    },
    navLink: {
      color: 'var(--text-secondary)',
      textDecoration: 'none',
      fontWeight: '500',
      padding: '0.5rem 0',
      borderBottom: '2px solid transparent',
      transition: 'color 0.2s, border-color 0.2s',
    },
    activeNavLink: {
      color: 'var(--color-primary)',
      borderBottom: '2px solid var(--color-primary)',
    },
    rightNav: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
    },
    main: {
      padding: '2rem',
      maxWidth: '1280px',
      margin: '0 auto',
    },
  };

  return (
    <div className="app-layout">
      <nav style={styles.nav}>
        <div style={styles.leftNav}>
          <NavLink to="/" style={styles.logo}>Feynman Platform</NavLink>
          {isAuthenticated && (
            <div style={styles.navLinks}>
              <NavLink to="/dashboard" style={({ isActive }) => ({ ...styles.navLink, ...(isActive ? styles.activeNavLink : {}) })}>仪表盘</NavLink>
              <NavLink to="/graph" style={({ isActive }) => ({ ...styles.navLink, ...(isActive ? styles.activeNavLink : {}) })}>知识图谱</NavLink>
              <NavLink to="/3d-world" style={({ isActive }) => ({ ...styles.navLink, ...(isActive ? styles.activeNavLink : {}) })}>3D视界</NavLink>
              <NavLink to="/agent" style={({ isActive }) => ({ ...styles.navLink, ...(isActive ? styles.activeNavLink : {}) })}>AI助手</NavLink>
            </div>
          )}
        </div>
        <div style={styles.rightNav}>
          {!isAuthenticated ? (
            <>
              <NavLink to="/login" style={styles.navLink}>登录</NavLink>
              <NavLink to="/register">
                <button className="primary">注册</button>
              </NavLink>
            </>
          ) : (
            <button onClick={handleLogout} className="secondary">
              登出
            </button>
          )}
        </div>
      </nav>
      
      <main style={styles.main}>
        <Outlet /> 
      </main>
    </div>
  );
}

export default Layout;
