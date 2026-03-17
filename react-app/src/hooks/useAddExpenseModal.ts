import { useCallback, useState } from 'react';

/**
 * Controls open/close state for the Add New Expense modal.
 * Logic isolated from UI per architecture checklist.
 */
export function useAddExpenseModal() {
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback(() => {
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  return { isOpen, open, close };
}
