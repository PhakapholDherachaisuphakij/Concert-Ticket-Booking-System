import { NavLink } from 'react-router';
import { useAppState } from '@/context/AppContext';

export function Navbar() {
  const { cart } = useAppState();
  const totalCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-brand">
          Starter Template
        </NavLink>

        <nav className="navbar-links" aria-label="Primary navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            Items
          </NavLink>
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            Admin
          </NavLink>
          <NavLink
            to="/checkout"
            className={({ isActive }) =>
              isActive ? 'nav-link active' : 'nav-link'
            }
          >
            Cart <span className="badge">{totalCount}</span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
