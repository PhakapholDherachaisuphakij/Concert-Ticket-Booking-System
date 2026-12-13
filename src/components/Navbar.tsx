import { NavLink } from 'react-router';
import styles from '@/index.module.css';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { useApp } from '@/context/AppContext';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout, totalCount } = useApp();

  return (
    <header className={styles['navbar']}>
      <div className={styles['navbar-inner']}>
        <NavLink to="/landing" className={styles['navbar-brand']}>
          Concert Ticket System
        </NavLink>

        <nav className={styles['navbar-links']} aria-label="Primary navigation">
          <NavLink
            to="/landing"
            className={({ isActive }) =>
              `${styles['navbar-nav-link']} ${isActive ? styles['navbar-active'] : ''}`.trim()
            }
          >
            Home
          </NavLink>

          <NavLink
            to="/concerts"
            className={({ isActive }) =>
              `${styles['navbar-nav-link']} ${isActive ? styles['navbar-active'] : ''}`.trim()
            }
          >
            Concerts
          </NavLink>

          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `${styles['navbar-nav-link']} ${isActive ? styles['navbar-active'] : ''}`.trim()
              }
            >
              Admin
            </NavLink>
          )}

          {isAuthenticated && (
            <NavLink
              to="/checkout"
              className={({ isActive }) =>
                `${styles['navbar-nav-link']} ${isActive ? styles['navbar-active'] : ''}`.trim()
              }
            >
              Cart <span className={styles['navbar-cart-badge']}>{totalCount}</span>
            </NavLink>
          )}

          <div className={styles['navbar-user-section']}>
            {isAuthenticated && user ? (
              <>
                <span className={styles['navbar-user-name']}>{user.username}</span>
                {isAdmin && <Badge variant="hot">Admin</Badge>}
                <Button variant="secondary" size="sm" onClick={logout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className={({ isActive }) =>
                    `${styles['navbar-nav-link']} ${isActive ? styles['navbar-active'] : ''}`.trim()
                  }
                >
                  Login
                </NavLink>
                <NavLink
                  to="/register"
                  className={({ isActive }) =>
                    `${styles['navbar-nav-link']} ${isActive ? styles['navbar-active'] : ''}`.trim()
                  }
                >
                  Register
                </NavLink>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
