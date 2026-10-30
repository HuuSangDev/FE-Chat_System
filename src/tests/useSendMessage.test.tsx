import { describe, it, expect } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { useSendMessage } from '../features/messages/useSendMessage';
import { createTestQueryClient } from './test-utils';
import { queryKeys } from '../lib/queryKeys';
import type { CursorPaginatedResponse } from '../types/api.types';
import type { Message } from '../types/message.types';

describe('useSendMessage Hook (Optimistic Updates)', () => {
  it('optimistically adds message to cache before mutation settles', async () => {
    const queryClient = createTestQueryClient();
    const conversationId = 'conv-1';

    // Populate initial cache
    queryClient.setQueryData(queryKeys.messages.infinite(conversationId), {
      pageParams: [null],
      pages: [
        {
          items: [],
          nextCursor: null,
          hasMore: false,
        },
      ],
    });

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useSendMessage(conversationId), { wrapper });

    act(() => {
      result.current.mutate({
        clientMsgId: 'cmsg-optimistic-test',
        content: 'Optimistic message testing',
        type: 'text',
      });
    });

    // Check cache has optimistic message
    await waitFor(() => {
      const cachedData = queryClient.getQueryData<{
        pages: Array<CursorPaginatedResponse<Message>>;
      }>(queryKeys.messages.infinite(conversationId));

      const firstPageItems = cachedData?.pages[0]?.items ?? [];
      expect(firstPageItems.length).toBeGreaterThan(0);
      expect(firstPageItems[0]?.content).toBe('Optimistic message testing');
    });

    // Wait for mutation to settle
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    // Final message in cache should now have status sent
    const settledData = queryClient.getQueryData<{
      pages: Array<CursorPaginatedResponse<Message>>;
    }>(queryKeys.messages.infinite(conversationId));
    expect(settledData?.pages[0]?.items[0]?.status).toBe('sent');
  });
});
