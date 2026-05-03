import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";

export interface CustomerInfo {
  id: string;
  name: string;
  email: string;
  phone: string;
  address?: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
}

interface CustomerAuthCtx {
  customer: CustomerInfo | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, customer: CustomerInfo) => void;
  logout: () => void;
  updateCustomer: (c: Partial<CustomerInfo>) => void;
}

const CustomerAuthContext = createContext<CustomerAuthCtx>({
  customer: null, token: null, isAuthenticated: false,
  login: () => {}, logout: () => {}, updateCustomer: () => {},
});

const TOKEN_KEY    = "ananya_customer_token";
const CUSTOMER_KEY = "ananya_customer_info";

export function getCustomerToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setCustomerToken(t: string): void {
  localStorage.setItem(TOKEN_KEY, t);
}
export function clearCustomerToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(CUSTOMER_KEY);
}

export function CustomerAuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [customer, setCustomer] = useState<CustomerInfo | null>(() => {
    try {
      const raw = localStorage.getItem(CUSTOMER_KEY);
      return raw ? (JSON.parse(raw) as CustomerInfo) : null;
    } catch { return null; }
  });

  /* sync to localStorage whenever customer changes */
  useEffect(() => {
    try {
      if (customer) localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
      else localStorage.removeItem(CUSTOMER_KEY);
    } catch { /* noop */ }
  }, [customer]);

  const login = useCallback((tok: string, info: CustomerInfo) => {
    setCustomerToken(tok);
    setToken(tok);
    setCustomer(info);
  }, []);

  const logout = useCallback(() => {
    clearCustomerToken();
    setToken(null);
    setCustomer(null);
  }, []);

  const updateCustomer = useCallback((partial: Partial<CustomerInfo>) => {
    setCustomer((prev) => prev ? { ...prev, ...partial } : null);
  }, []);

  return (
    <CustomerAuthContext.Provider value={{ customer, token, isAuthenticated: !!token, login, logout, updateCustomer }}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  return useContext(CustomerAuthContext);
}
