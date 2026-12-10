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
        <NavLink to="/" className={styles.brand}>
          ระบบจองบัตรคอนเสิร์ต
        </NavLink>

        <nav className={styles.links} aria-label="เมนูหลัก">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`.trim()
            }
          >
            คอนเสิร์ต
          </NavLink>

          {isAdmin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.active : ''}`.trim()
              }
            >
              จัดการระบบ
            </NavLink>
          )}

          <NavLink
            to="/checkout"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`.trim()
            }
          >
            ตะกร้า <span className={styles.cartBadge}>{totalCount}</span>
          </NavLink>

          <div className={styles.userSection}>
            {isAuthenticated && user ? (
              <>
                <span className={styles.userName}>{user.username}</span>
                {isAdmin && <Badge variant="hot">ผู้ดูแล</Badge>}
                <Button variant="secondary" size="sm" onClick={logout}>
                  ออกจากระบบ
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
                  เข้าสู่ระบบ
                </NavLink>
                <NavLink
                  to="/register"
                  className={({ isActive }) =>
                    `${styles.navLink} ${isActive ? styles.active : ''}`.trim()
                  }
                >
                  สมัครสมาชิก
                </NavLink>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
