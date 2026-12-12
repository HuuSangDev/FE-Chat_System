import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { conversationsApi } from './conversations.api';
import { queryKeys } from '../../lib/queryKeys';
import { normalizeError } from '../../services/http/error';
import type { Conversation } from '../../types/conversation.types';

type ListSnapshot = [readonly unknown[], Conversation[] | undefined];

function sortByPinnedAndRecent(items: Conversation[]): Conversation[] {
  return [...items].sort((a, b) => {
    const pinDiff = Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned));
    if (pinDiff !== 0) return pinDiff;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

function useOptimisticConversationPatch<TVariables, TData>(options: {
  conversationId: string;
  mutationFn: (variables: TVariables) => Promise<TData>;
  applyToList: (
    items: Conversation[],
    variables: TVariables,
    listKey: readonly unknown[],
  ) => Conversation[];
  applyToDetail?: (detail: Conversation, variables: TVariables) => Conversation;
  onSuccessToast?: (variables: TVariables) => string | undefined;
  resolveErrorMessage: (err: unknown) => string;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: options.mutationFn,
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.conversations.all });

      const previousLists = queryClient.getQueriesData<Conversation[]>({
        queryKey: [...queryKeys.conversations.all, 'list'],
      });
      const previousDetail = queryClient.getQueryData<Conversation>(
        queryKeys.conversations.detail(options.conversationId),
      );

      for (const [key, list] of previousLists) {
        if (!list) continue;
        queryClient.setQueryData<Conversation[]>(key, options.applyToList(list, variables, key));
      }

      if (previousDetail && options.applyToDetail) {
        queryClient.setQueryData<Conversation>(
          queryKeys.conversations.detail(options.conversationId),
          options.applyToDetail(previousDetail, variables),
        );
      }

      return { previousLists, previousDetail };
    },
    onError: (err, _variables, context) => {
      if (context?.previousLists) {
        for (const [key, list] of context.previousLists as ListSnapshot[]) {
          queryClient.setQueryData(key, list);
        }
      }
      if (context?.previousDetail) {
        queryClient.setQueryData(
          queryKeys.conversations.detail(options.conversationId),
          context.previousDetail,
        );
      }
      toast.error(options.resolveErrorMessage(err));
    },
    onSuccess: (_data, variables) => {
      const msg = options.onSuccessToast?.(variables);
      if (msg) {
        toast.success(msg);
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
    },
  });
}

export function useMarkAsRead(conversationId: string) {
  return useOptimisticConversationPatch<number | undefined, unknown>({
    conversationId,
    mutationFn: (upToSeq) =>
      conversationsApi.markAsRead(conversationId, upToSeq !== undefined ? { upToSeq } : undefined),
    applyToList: (items) =>
      items.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c)),
    applyToDetail: (detail) => ({ ...detail, unreadCount: 0 }),
    onSuccessToast: () => 'Đã đánh dấu đã đọc',
    resolveErrorMessage: (err) => normalizeError(err).message || 'Không thể đánh dấu đã đọc',
  });
}

export function useMuteConversation(conversationId: string) {
  return useOptimisticConversationPatch<{ muted: boolean; mutedUntil?: string | null }, unknown>({
    conversationId,
    mutationFn: (req) => conversationsApi.muteConversation(conversationId, req),
    applyToList: (items, vars) =>
      items.map((c) =>
        c.id === conversationId
          ? { ...c, isMuted: vars.muted, mutedUntil: vars.muted ? vars.mutedUntil ?? null : null }
          : c,
      ),
    applyToDetail: (detail, vars) => ({
      ...detail,
      isMuted: vars.muted,
      mutedUntil: vars.muted ? vars.mutedUntil ?? null : null,
    }),
    onSuccessToast: (vars) =>
      vars.muted ? 'Đã tắt thông báo hội thoại' : 'Đã bật lại thông báo hội thoại',
    resolveErrorMessage: (err) =>
      normalizeError(err).message || 'Không thể cập nhật trạng thái thông báo',
  });
}

export function usePinConversation(conversationId: string) {
  return useOptimisticConversationPatch<{ pinned: boolean }, unknown>({
    conversationId,
    mutationFn: (req) => conversationsApi.pinConversation(conversationId, req),
    applyToList: (items, vars) =>
      sortByPinnedAndRecent(
        items.map((c) => (c.id === conversationId ? { ...c, isPinned: vars.pinned } : c)),
      ),
    applyToDetail: (detail, vars) => ({ ...detail, isPinned: vars.pinned }),
    onSuccessToast: (vars) => (vars.pinned ? 'Đã ghim hội thoại' : 'Đã bỏ ghim hội thoại'),
    resolveErrorMessage: (err) => {
      const normalized = normalizeError(err);
      if (normalized.status === 422 || normalized.code === 1030 || normalized.code === 'PIN_LIMIT') {
        return 'Bạn chỉ có thể ghim tối đa 5 hội thoại.';
      }
      return normalized.message || 'Không thể cập nhật ghim hội thoại';
    },
  });
}

export function useArchiveConversation(conversationId: string) {
  return useOptimisticConversationPatch<{ archived: boolean }, unknown>({
    conversationId,
    mutationFn: (req) => conversationsApi.archiveConversation(conversationId, req),
    applyToList: (items, vars, listKey) => {
      const isArchivedTab = listKey.includes('archived');
      if (isArchivedTab && !vars.archived) {
        return items.filter((c) => c.id !== conversationId);
      }
      if (!isArchivedTab && vars.archived) {
        return items.filter((c) => c.id !== conversationId);
      }
      return items.map((c) =>
        c.id === conversationId ? { ...c, isArchived: vars.archived } : c,
      );
    },
    applyToDetail: (detail, vars) => ({ ...detail, isArchived: vars.archived }),
    onSuccessToast: (vars) =>
      vars.archived ? 'Đã lưu trữ hội thoại' : 'Đã bỏ lưu trữ hội thoại',
    resolveErrorMessage: (err) =>
      normalizeError(err).message || 'Không thể cập nhật lưu trữ hội thoại',
  });
}
