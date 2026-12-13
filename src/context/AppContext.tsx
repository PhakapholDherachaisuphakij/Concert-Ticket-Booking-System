import { createContext, useContext, useReducer, type ReactNode } from 'react';
import type { CartItem, Concert } from '@/types/concert.type';
import type { PublicUser } from '@/types/user.type';

interface AppState {
  currentUser: PublicUser | null;
  cart: CartItem[];
}

type AppAction =
  | { type: 'LOGIN'; payload: PublicUser }
  | { type: 'LOGOUT' }
  | { type: 'ADD_TO_CART'; payload: { concert: Concert; quantity?: number } }
  | { type: 'REMOVE_FROM_CART'; payload: { concertId: string } }
  | { type: 'UPDATE_CART_QUANTITY'; payload: { concertId: string; quantity: number } }
  | { type: 'CLEAR_CART' };

const initialAppState: AppState = {
  currentUser: null,
  cart: [],
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'LOGIN': {
      return {
        ...state,
        currentUser: action.payload,
      };
    }

    case 'LOGOUT': {
      return {
        ...state,
        currentUser: null,
        cart: [],
      };
    }

    case 'ADD_TO_CART': {
      const { concert, quantity = 1 } = action.payload;
      if (quantity <= 0 || concert.availableSeats <= 0) {
        return state;
      }

      const existing = state.cart.find((entry) => entry.concert.id === concert.id);
      if (existing) {
        return {
          ...state,
          cart: state.cart.map((entry) =>
            entry.concert.id === concert.id
              ? {
                  ...entry,
                  quantity: Math.min(entry.quantity + quantity, concert.availableSeats),
                }
              : entry,
          ),
        };
      }

      return {
        ...state,
        cart: [
          ...state.cart,
          { concert, quantity: Math.min(quantity, concert.availableSeats) },
        ],
      };
    }

    case 'REMOVE_FROM_CART': {
      return {
        ...state,
        cart: state.cart.filter((entry) => entry.concert.id !== action.payload.concertId),
      };
    }

    case 'UPDATE_CART_QUANTITY': {
      const { concertId, quantity } = action.payload;
      if (quantity <= 0) {
        return {
          ...state,
          cart: state.cart.filter((entry) => entry.concert.id !== concertId),
        };
      }

      return {
        ...state,
        cart: state.cart.map((entry) =>
          entry.concert.id === concertId
            ? { ...entry, quantity: Math.min(quantity, entry.concert.availableSeats) }
            : entry,
        ),
      };
    }

    case 'CLEAR_CART': {
      return {
        ...state,
        cart: [],
      };
    }

    default:
      return state;
  }
}

interface AppContextValue {
  user: PublicUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (user: PublicUser) => void;
  logout: () => void;
  cart: CartItem[];
  totalCount: number;
  totalAmount: number;
  addToCart: (concert: Concert, quantity: number) => void;
  updateQuantity: (concertId: string, quantity: number) => void;
  removeFromCart: (concertId: string) => void;
  clearCart: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [{ currentUser: user, cart }, dispatch] = useReducer(appReducer, initialAppState);

  function login(user: PublicUser) {
    dispatch({ type: 'LOGIN', payload: user });
  }

  function logout() {
    dispatch({ type: 'LOGOUT' });
  }

  function addToCart(concert: Concert, quantity: number) {
    dispatch({ type: 'ADD_TO_CART', payload: { concert, quantity } });
  }

  function updateQuantity(concertId: string, quantity: number) {
    dispatch({ type: 'UPDATE_CART_QUANTITY', payload: { concertId, quantity } });
  }

  function removeFromCart(concertId: string) {
    dispatch({ type: 'REMOVE_FROM_CART', payload: { concertId } });
  }

  function clearCart() {
    dispatch({ type: 'CLEAR_CART' });
  }

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce((sum, item) => sum + item.concert.price * item.quantity, 0);

  return (
    <AppContext.Provider value={{
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      login,
      logout,
      cart,
      totalCount,
      totalAmount,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const app = useContext(AppContext);
  if (!app) throw new Error('useApp must be used within AppProvider');
  return app;
}
