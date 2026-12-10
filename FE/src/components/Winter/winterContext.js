import { createContext, useContext } from 'react';

export const WinterContext = createContext({ isActive: false });

export function useWinter() {
  return useContext(WinterContext);
}
