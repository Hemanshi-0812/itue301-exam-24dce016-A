import { createContext, useCallback, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

const readStoredAuth = () => {
  let customer = null;
  try {
    customer = JSON.parse(localStorage.getItem("customer") || "null");
  } catch {
    localStorage.removeItem("customer");
  }

  return {
    customer,
    token: localStorage.getItem("token"),
    role: localStorage.getItem("role") || customer?.role || null
  };
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(readStoredAuth);

  const login = useCallback((data) => {
    const nextAuth = {
      customer: data.customer,
      token: data.token,
      role: data.customer.role
    };
    setAuth(nextAuth);
    localStorage.setItem("customer", JSON.stringify(nextAuth.customer));
    localStorage.setItem("token", nextAuth.token);
    localStorage.setItem("role", nextAuth.role);
  }, []);

  const logout = useCallback(() => {
    setAuth({ customer: null, token: null, role: null });
    localStorage.removeItem("customer");
    localStorage.removeItem("token");
    localStorage.removeItem("role");
  }, []);

  const value = useMemo(() => ({ ...auth, login, logout }), [auth, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// The hook shares this context with the provider.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
