import { useEffect, useRef } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useConversations } from '../../features/conversations/useConversations';
import { useConversationDetail } from '../../features/conversations/useConversationDetail';
import { useConversationMembers } from '../../features/conversations/useConversationMembers';
import { useAddMembers } from '../../features/conversations/useAddMembers';
import { useCreateConversation } from '../../features/conversations/useCreateConversation';
import { useCreateGroup } from '../../features/conversations/useCreateGroup';
import { useUpdateGroup } from '../../features/conversations/useUpdateGroup';
import { useDeleteConversation } from '../../features/conversations/useDeleteConversation';
import { useMessages } from '../../features/messages/useMessages';
import { useSendMessage } from '../../features/messages/useSendMessage';
import { useEditMessage } from '../../features/messages/useEditMessage';
import { useDeleteMessage } from '../../features/messages/useDeleteMessage';
import { useSocketEvent } from '../../hooks/socket/useSocketEvent';
import { useTyping } from '../../hooks/socket/useTyping';
import { useAuthStore } from '../../stores/authStore';
import { useSocketStore } from '../../stores/socketStore';
import type { Conversation } from '../../types/conversation.types';
import type { ConversationDisbandedEvent, MemberRemovedEvent } from '../../types/socket.types';

export function useChatPageHooks() {
  const { conversationId = '' } = useParams<{ conversationId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const isNew = conversationId === 'new';
  const targetUserId = searchParams.get('userId');
  const hasTriggeredCreateRef = useRef(false);

  // 1. Quản lý trạng thái danh sách và chi tiết cuộc trò chuyện
  const { data: conversations = [], isLoading: isLoadingConversations } = useConversations();
  const { data: detailConversation, isLoading: isLoadingDetail } = useConversationDetail(
    !isNew && conversationId ? conversationId : '',
  );

  // Tìm cuộc trò chuyện đang active (ưu tiên detail fetched, fallback sang item trong danh sách)
  const activeConversation: Conversation | undefined =
    detailConversation || conversations.find((c) => c.id === conversationId);

  // 2. Mutations tạo / cập nhật / xóa cuộc trò chuyện & thành viên
  const { startDirectChat, isPending: isStartingChat } = useCreateConversation();
  const { mutate: createGroup, isPending: isCreatingGroup } = useCreateGroup();
  const { mutate: updateGroup, isPending: isUpdatingGroup } = useUpdateGroup(conversationId);
  const { mutate: deleteOrHideConversation, isPending: isDeletingConversation } = useDeleteConversation(conversationId);
  const { mutate: addMembers, isPending: isAddingMembers } = useAddMembers(conversationId);

  const {
    members,
    totalCount: memberTotalCount,
    isLoading: isLoadingMembers,
    hasNextPage: hasMoreMembers,
    fetchNextPage: fetchMoreMembers,
    isFetchingNextPage: isFetchingMoreMembers,
  } = useConversationMembers(!isNew && conversationId ? conversationId : '');

  // Điều hướng về /chats nếu nhóm đang mở bị giải tán realtime
  useSocketEvent<ConversationDisbandedEvent>('CONVERSATION_DISBANDED', (event) => {
    if (event.conversationId === conversationId) {
      toast.info('Nhóm trò chuyện này đã bị giải tán.');
      navigate('/chats');
    }
  });

  // Điều hướng về /chats và thông báo nếu bản thân bị xóa khỏi nhóm đang mở
  useSocketEvent<MemberRemovedEvent>('MEMBER_REMOVED', (event) => {
    const currentUserId = useAuthStore.getState().user?.id;
    if (
      event.conversationId === conversationId &&
      currentUserId &&
      event.removedUserId === currentUserId
    ) {
      if ('LEFT' !== event.reason) {
        toast.error('Bạn đã bị xóa khỏi nhóm trò chuyện.');
      }
      navigate('/chats');
    }
  });

  // 3. Tự động xử lý khi người dùng điều hướng tới /chats/new?userId=...
  useEffect(() => {
    if (isNew && targetUserId && !hasTriggeredCreateRef.current) {
      hasTriggeredCreateRef.current = true;
      startDirectChat(targetUserId);
    }
  }, [isNew, targetUserId, startDirectChat]);

  // 4. Lấy lịch sử và quản lý tin nhắn
  const {
    messages,
    isLoading: isLoadingMessages,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useMessages(conversationId);

  // 5. Mutations thao tác tin nhắn
  const { mutate: sendMessage, isPending: isSendingMessage } = useSendMessage(conversationId);
  const { mutate: editMessage, isPending: isEditingMessage } = useEditMessage(conversationId);
  const { mutate: deleteMessage, isPending: isDeletingMessage } = useDeleteMessage(conversationId);

  // 6. Trạng thái kết nối WebSocket & Typing indicator
  const socketStatus = useSocketStore((s) => s.status);
  const isSocketConnected = useSocketStore((s) => s.isConnected);
  const { typingUsers } = useTyping(!isNew && conversationId ? conversationId : '');

  return {
    // Routing & IDs
    conversationId,
    isNew,
    targetUserId,

    // Conversation State
    conversations,
    activeConversation,
    isLoadingConversations,
    isLoadingDetail,

    // Conversation Actions
    startDirectChat,
    isStartingChat,
    createGroup,
    isCreatingGroup,
    updateGroup,
    isUpdatingGroup,
    deleteOrHideConversation,
    isDeletingConversation,
    addMembers,
    isAddingMembers,

    // Members State
    members,
    memberTotalCount,
    isLoadingMembers,
    hasMoreMembers,
    fetchMoreMembers,
    isFetchingMoreMembers,

    // Message State & Pagination
    messages,
    isLoadingMessages,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,

    // Message Actions
    sendMessage,
    isSendingMessage,
    editMessage,
    isEditingMessage,
    deleteMessage,
    isDeletingMessage,

    // Socket status & Typing
    socketStatus,
    isSocketConnected,
    typingUsers,

    // Navigation helper
    navigateToChat: (id: string) => navigate(`/chats/${id}`),
  };
}

