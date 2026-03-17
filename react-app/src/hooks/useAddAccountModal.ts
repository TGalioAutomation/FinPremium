import { useCallback, useState } from 'react';

/**
 * Controls open/close state for the Add Account (Connect Account) modal.
 * Logic isolated from UI per architecture checklist.
 */
export function useAddAccountModal() {
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback(() => {
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  return { isOpen, open, close };
}
