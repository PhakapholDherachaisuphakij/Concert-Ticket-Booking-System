import { NavLink } from 'react-router';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { useAuth, useCart } from '@/context/AppContext';
import styles from '@/styles/components/Navbar.module.css';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { totalCount } = useCart();

  return (
    <header className={styles.navbar}>
      <div className={styles.inner}>
        <NavLink to="/landing" className={styles.brand}>
          Concert Ticket System
        </NavLink>

        <nav className={styles.links} aria-label="Primary navigation">
          <NavLink
            to="/landing"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`.trim()
            }
          >
            Home
          </NavLink>

          <NavLink
            to="/concerts"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`.trim()
            }
          >
            Concerts
          </NavLink>

          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.active : ''}`.trim()
              }
            >
              Admin
            </NavLink>
          )}

          {isAuthenticated && (
            <NavLink
              to="/checkout"
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.active : ''}`.trim()
              }
            >
              Cart <span className={styles.cartBadge}>{totalCount}</span>
            </NavLink>
          )}

          <div className={styles.userSection}>
            {isAuthenticated && user ? (
              <>
                <span className={styles.userName}>{user.username}</span>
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
                    `${styles.navLink} ${isActive ? styles.active : ''}`.trim()
                  }
                >
                  Login
                </NavLink>
                <NavLink
                  to="/register"
                  className={({ isActive }) =>
                    `${styles.navLink} ${isActive ? styles.active : ''}`.trim()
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
