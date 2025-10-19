import { createContext, useContext, useState, useEffect } from 'react';

// Create Context
const BalanceContext = createContext();

// Provider Component
export function BalanceProvider({ children }) {
  // Default starting balance
  const DEFAULT_BALANCE = 1024.0;

  // Load balance from localStorage if available, else default
  const [balance, setBalance] = useState(() => {
    const saved = localStorage.getItem('balance');
    return saved ? parseFloat(saved) : DEFAULT_BALANCE;
  });

  // Save balance to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('balance', balance);
  // console.log(`Current balance: ${balance}`); // <-- Logs balance to console

  }, [balance]);

  // Reset balance when the tab or window is closed/refreshed
  useEffect(() => {
    const handleBeforeUnload = () => {
      localStorage.setItem('balance', DEFAULT_BALANCE);
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  return (
    <BalanceContext.Provider value={{ balance, setBalance }}>
      {children}
    </BalanceContext.Provider>
  );
}

// Custom Hook for Easy Access
export function useBalance() {
  return useContext(BalanceContext);
}
