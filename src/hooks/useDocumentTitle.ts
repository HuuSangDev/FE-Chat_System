import { useEffect } from 'react';

export function useDocumentTitle(title: string, unreadCount?: number): void {
  useEffect(() => {
    const prefix = unreadCount && unreadCount > 0 ? `(${unreadCount}) ` : '';
    document.title = `${prefix}${title} - ChatSystem`;
  }, [title, unreadCount]);
}
