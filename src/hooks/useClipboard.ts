import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import i18next from 'i18next';

export function useClipboard(timeoutMs: number = 2000) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(
    async (text: string) => {
      if (!navigator?.clipboard) {
        toast.error('Trình duyệt không hỗ trợ sao chép');
        return false;
      }

      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        toast.success(i18next.t('chat.copySuccess', 'Đã sao chép vào bộ nhớ tạm'));
        setTimeout(() => setCopied(false), timeoutMs);
        return true;
      } catch {
        toast.error('Không thể sao chép văn bản');
        return false;
      }
    },
    [timeoutMs],
  );

  return { copied, copy };
}
