import { createContext, useContext } from 'react';

export interface LenisContextValue {
  scrollTo: (target: string | number | HTMLElement, offset?: number) => void;
  stop: () => void;
  start: () => void;
}

export const LenisContext = createContext<LenisContextValue | null>(null);

export function useLenis(): LenisContextValue {
  const ctx = useContext(LenisContext);
  if (!ctx) {
    return {
      scrollTo: () => {},
      stop: () => {},
      start: () => {},
    };
  }
  return ctx;
}
