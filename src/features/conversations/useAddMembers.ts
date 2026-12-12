import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { conversationsApi } from './conversations.api';
import { queryKeys } from '../../lib/queryKeys';
import { normalizeError } from '../../services/http/error';
import type { ApiError } from '../../types/api.types';

export function resolveAddMembersErrorMessage(err: unknown): string {
  const normalized: ApiError = normalizeError(err);

  if (normalized.status === 409 || normalized.code === 1024 || normalized.code === 'ALREADY_MEMBER') {
    return 'Người dùng này đã là thành viên trong nhóm.';
  }
  if (normalized.status === 403 || normalized.code === 1015 || normalized.code === 1002) {
    return 'Bạn không có quyền thêm thành viên vào nhóm này.';
  }
  if (normalized.code === 1025) {
    return 'Nhóm đã đạt giới hạn số lượng thành viên tối đa.';
  }
  if (normalized.code === 1026) {
    return 'Chỉ có thể thêm thành viên vào cuộc trò chuyện nhóm.';
  }

  return normalized.message || 'Không thể thêm thành viên vào nhóm.';
}

export function useAddMembers(conversationId: string, onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userIds: string[]) => await conversationsApi.addMembers(conversationId, userIds),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.members(conversationId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.detail(conversationId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.messages.infinite(conversationId) });

      const addedCount = res.added?.length ?? 0;
      const skippedCount = res.skipped?.length ?? 0;

      if (addedCount > 0 && skippedCount > 0) {
        toast.success(`Đã thêm ${addedCount} thành viên (${skippedCount} người được bỏ qua).`);
      } else if (addedCount > 0) {
        toast.success(`Đã thêm ${addedCount} thành viên vào nhóm.`);
      } else if (skippedCount > 0) {
        toast.info(`Không có thành viên mới nào được thêm (${skippedCount} người bị bỏ qua).`);
      }

      if (onSuccessCallback) {
        onSuccessCallback();
      }
    },
    onError: (err) => {
      toast.error(resolveAddMembersErrorMessage(err));
    },
  });
}
