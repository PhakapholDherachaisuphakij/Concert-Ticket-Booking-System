import { useReducer, type ReactNode } from 'react';
import { AppDispatchContext, AppStateContext } from '@/context/AppContext';
import { appReducer, initialAppState } from '@/reducers/appReducer';

interface AppProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: AppProviderProps) {
  const [state, dispatch] = useReducer(appReducer, initialAppState);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}
