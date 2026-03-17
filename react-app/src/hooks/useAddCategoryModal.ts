import { useCallback, useState } from 'react';

/**
 * Open/close state for the Add Category modal. Logic isolated from UI.
 */
export function useAddCategoryModal() {
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  return { isOpen, open, close };
}
