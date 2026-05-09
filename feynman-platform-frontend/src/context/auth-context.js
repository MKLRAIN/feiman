import { createContext, useContext } from 'react';

// Named export expected by AuthContext.jsx
export const AuthContext = createContext(null);

// Convenience hook for consumers
export function useAuth() {
  return useContext(AuthContext);
}
