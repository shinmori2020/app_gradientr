import { useState, useCallback } from 'react';

export const useClipboard = (resetDelay = 1500) => {
  const [copiedText, setCopiedText] = useState(null);

  const copy = useCallback(
    async (text) => {
      await navigator.clipboard.writeText(text);
      setCopiedText(text);
      setTimeout(() => setCopiedText(null), resetDelay);
    },
    [resetDelay],
  );

  return { copy, copiedText, isCopied: (text) => copiedText === text };
};
