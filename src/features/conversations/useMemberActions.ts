import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { conversationsApi } from './conversations.api';
import { queryKeys } from '../../lib/queryKeys';
import { normalizeError } from '../../services/http/error';
import type { BackendParticipantRole, LeaveGroupRequest } from '../../types/conversation.types';

export function useRemoveMember(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => conversationsApi.removeMember(conversationId, userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.members(conversationId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.detail(conversationId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.messages.infinite(conversationId) });
      toast.success('Đã xóa thành viên khỏi nhóm');
    },
    onError: (err) => {
      const normalized = normalizeError(err);
      if (normalized.status === 403 || normalized.code === 1015) {
        toast.error('Bạn không có quyền xóa thành viên này');
        return;
      }
      toast.error(normalized.message || 'Không thể xóa thành viên');
    },
  });
}

export function useUpdateMemberRole(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: BackendParticipantRole }) =>
      conversationsApi.updateMemberRole(conversationId, userId, { role }),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.members(conversationId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.detail(conversationId) });
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.messages.infinite(conversationId) });
      if ('OWNER' === res.role) {
        toast.success('Đã chuyển quyền chủ nhóm');
      } else {
        toast.success(
          'ADMIN' === res.role ? 'Đã cấp quyền Quản trị viên' : 'Đã chuyển thành Thành viên',
        );
      }
    },
    onError: (err) => {
      const normalized = normalizeError(err);
      if (normalized.status === 403 || normalized.code === 1015) {
        toast.error('Bạn không có quyền thay đổi vai trò thành viên này');
        return;
      }
      toast.error(normalized.message || 'Không thể thay đổi quyền thành viên');
    },
  });
}

export function useLeaveGroup(conversationId: string, onSuccessCallback?: () => void) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (request?: LeaveGroupRequest) => conversationsApi.leaveGroup(conversationId, request),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.conversations.all });
      if (res.groupDeleted) {
        toast.success('Bạn là thành viên cuối cùng, nhóm đã được giải tán');
      } else {
        toast.success('Đã rời khỏi nhóm trò chuyện');
      }
      if (onSuccessCallback) {
        onSuccessCallback();
      }
      navigate('/chats');
    },
    onError: (err) => {
      const normalized = normalizeError(err);
      toast.error(normalized.message || 'Không thể rời nhóm');
    },
  });
}
