import { useEffect, useReducer, type ReactNode } from 'react';
import { AppDispatchContext, AppStateContext } from '@/context/AppContext';
import { appReducer, initialAppState } from '@/reducers/appReducer';
import type { AppState } from '@/types/concert.type';

const STORAGE_KEY = 'concert_booking_app_state';

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return initialAppState;
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      currentUser: parsed.currentUser ?? null,
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
    };
  } catch {
    return initialAppState;
  }
}

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [state, dispatch] = useReducer(appReducer, undefined, loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}
