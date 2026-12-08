import { useContext } from 'react';
import { FinanceContext } from '../context/FinanceContext.jsx';

/** Access all finance data and actions. Must be used inside <FinanceProvider>. */
export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used inside a FinanceProvider');
  }
  return context;
}
