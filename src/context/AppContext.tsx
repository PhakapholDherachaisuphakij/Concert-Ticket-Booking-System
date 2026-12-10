import { createContext, useContext, type Dispatch } from 'react';
import type { AppAction, AppState } from '@/types/concert.type';

export const AppStateContext = createContext<AppState | null>(null);
export const AppDispatchContext = createContext<Dispatch<AppAction> | null>(null);

export function useAppState(): AppState {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppProvider');
  }
  return context;
}

export function useAppDispatch(): Dispatch<AppAction> {
  const context = useContext(AppDispatchContext);
  if (!context) {
    throw new Error('useAppDispatch must be used within an AppProvider');
  }
  return context;
}

export function useAuth() {
  const { currentUser } = useAppState();
  const dispatch = useAppDispatch();

  return {
    user: currentUser,
    isAuthenticated: Boolean(currentUser),
    isAdmin: currentUser?.role === 'admin',
    logout: () => dispatch({ type: 'LOGOUT' }),
  };
}

export function useCart() {
  const { cart } = useAppState();
  const dispatch = useAppDispatch();

  const totalCount = cart.reduce((sum, entry) => sum + entry.quantity, 0);
  const totalAmount = cart.reduce(
    (sum, entry) => sum + entry.concert.price * entry.quantity,
    0,
  );

  return {
    cart,
    totalCount,
    totalAmount,
    dispatch,
  };
}
