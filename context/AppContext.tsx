import React, { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { appReducer, INITIAL_STATE, type AppAction, type AppState } from './appReducer';
import { loadHistory, saveHistory } from '@/utils/tracking';

interface ContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

const AppContext = createContext<ContextValue | undefined>(undefined);

interface ProviderProps {
  children: ReactNode;
}

export function AppProvider({ children }: ProviderProps) {
  const [state, dispatch] = useReducer(appReducer, INITIAL_STATE);

  // Load persisted history on mount.
  useEffect(() => {
    let mounted = true;
    loadHistory(AsyncStorage).then((history) => {
      if (mounted && history.length > 0) {
        dispatch({ type: 'LOAD_HISTORY', history });
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Persist history whenever it changes.
  useEffect(() => {
    saveHistory(AsyncStorage, state.history).catch(() => {
      /* swallow — storage failure should not crash the app */
    });
  }, [state.history]);

  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/** Hook for accessing app state and dispatching actions. */
export function useApp(): ContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
