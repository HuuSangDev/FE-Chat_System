import React, { useState, useRef, useEffect } from 'react';
import { Plus, Smile, Sticker, Mic, Send, X, Loader2, CornerDownRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../ui';
import { EditMessageBar } from './EditMessageBar';
import { AttachMenu } from './AttachMenu';
import { EmojiPicker } from './EmojiPicker';
import { StickerPanel } from './StickerPanel';
import { VoiceRecorder } from './VoiceRecorder';
import { useSendMessage } from '../../../features/messages/useSendMessage';
import { useEditMessage } from '../../../features/messages/useEditMessage';
import { useUpload } from '../../../features/media/useUpload';
import { useTyping } from '../../../hooks/socket/useTyping';
import { useDraftStore } from '../../../stores/draftStore';
import type { Attachment } from '../../../types/message.types';

interface ComposerProps {
  conversationId: string;
}

export const Composer: React.FC<ComposerProps> = ({ conversationId }) => {
  const { t } = useTranslation();
  const [content, setContent] = useState('');
  const [isAttachOpen, setIsAttachOpen] = useState(false);
  const [isEmojiOpen, setIsEmojiOpen] = useState(false);
  const [isStickerOpen, setIsStickerOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [pendingAttachments, setPendingAttachments] = useState<Attachment[]>([]);

  const attachBtnRef = useRef<HTMLButtonElement>(null);
  const emojiBtnRef = useRef<HTMLButtonElement>(null);
  const stickerBtnRef = useRef<HTMLButtonElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { sendTyping } = useTyping(conversationId);
  const { mutate: sendMessage, isPending: isSending } = useSendMessage(conversationId);
  const { mutate: editMessage } = useEditMessage(conversationId);
  const { upload, isUploading, progress } = useUpload();

  const editingMessage = useDraftStore((s) => s.editingMessage);
  const setEditingMessage = useDraftStore((s) => s.setEditingMessage);
  const replyingToMessage = useDraftStore((s) => s.replyingToMessage);
  const setReplyingToMessage = useDraftStore((s) => s.setReplyingToMessage);
  const getDraft = useDraftStore((s) => s.getDraft);
  const setDraft = useDraftStore((s) => s.setDraft);

  // Restore draft or populate editing text
  useEffect(() => {
    if (editingMessage) {
      setContent(editingMessage.content);
      textareaRef.current?.focus();
    } else {
      setContent(getDraft(conversationId));
    }
  }, [conversationId, editingMessage, getDraft]);

  useEffect(() => {
    if (replyingToMessage) {
      textareaRef.current?.focus();
    }
  }, [replyingToMessage]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setContent(text);
    if (!editingMessage) {
      setDraft(conversationId, text);
    }
    sendTyping(text.length > 0);
  };

  const handleSend = () => {
    if (editingMessage) {
      if (content.trim()) {
        editMessage({ messageId: editingMessage.id, content: content.trim() });
        setContent('');
      }
      return;
    }

    if (!content.trim() && pendingAttachments.length === 0) return;

    const clientMsgId = `cmsg-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

    sendMessage({
      clientMsgId,
      content: content.trim(),
      type: pendingAttachments[0]?.mimeType.startsWith('image')
        ? 'image'
        : pendingAttachments[0]?.mimeType.startsWith('video')
        ? 'video'
        : pendingAttachments.length > 0
        ? 'document'
        : 'text',
      replyToMessageId: replyingToMessage?.id,
      attachments: pendingAttachments,
    });

    setContent('');
    setPendingAttachments([]);
    setReplyingToMessage(null);
    setDraft(conversationId, '');
    sendTyping(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSelectFile = async (file: File) => {
    const attachment = await upload(file);
    if (attachment) {
      setPendingAttachments((prev) => [...prev, attachment]);
    }
  };

  const handleVoiceSend = (durationSeconds: number) => {
    setIsRecording(false);
    const clientMsgId = `cmsg-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    sendMessage({
      clientMsgId,
      content: 'Tin nhắn thoại',
      type: 'audio',
      attachments: [
        {
          fileName: 'voice_note.mp3',
          fileSize: 120000,
          mimeType: 'audio/mp3',
          url: 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg',
          duration: durationSeconds,
        },
      ],
    });
  };

  const isSendDisabled =
    (!content.trim() && pendingAttachments.length === 0) ||
    isSending ||
    isUploading ||
    !conversationId ||
    conversationId === 'new';

  return (
    <div className="flex flex-col border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shrink-0">
      {/* Edit message preview bar */}
      <EditMessageBar
        message={editingMessage}
        onCancel={() => {
          setEditingMessage(null);
          setContent(getDraft(conversationId));
        }}
        onConfirm={handleSend}
      />

      {/* Reply chip preview bar */}
      {replyingToMessage && !editingMessage && (
        <div className="flex items-center justify-between border-t border-slate-200 bg-primary-50/70 px-4 py-2 text-xs dark:border-slate-800 dark:bg-primary-950/30">
          <div className="flex items-center gap-2 overflow-hidden">
            <CornerDownRight className="h-4 w-4 shrink-0 text-primary-600 dark:text-primary-400" />
            <div className="flex flex-col overflow-hidden">
              <span className="font-semibold text-primary-800 dark:text-primary-300">
                Đang trả lời {replyingToMessage.senderName || 'tin nhắn'}
              </span>
              <span className="truncate text-slate-600 dark:text-slate-400">
                {replyingToMessage.content || `[${replyingToMessage.type.toUpperCase()}]`}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setReplyingToMessage(null)}
            aria-label="Hủy trả lời"
            className="ml-3 shrink-0 rounded-full p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Voice Recorder UI */}
      {isRecording ? (
        <VoiceRecorder
          isRecording={isRecording}
          onCancel={() => setIsRecording(false)}
          onSend={handleVoiceSend}
        />
      ) : (
        <div className="flex flex-col p-3 gap-2">
          {/* Pending Attachments List */}
          {pendingAttachments.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pb-1">
              {pendingAttachments.map((att, idx) => (
                <div
                  key={idx}
                  className="relative flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                >
                  <span className="max-w-[140px] truncate font-medium">{att.fileName}</span>
                  <button
                    onClick={() => setPendingAttachments((prev) => prev.filter((_, i) => i !== idx))}
                    className="rounded-full text-slate-400 hover:text-rose-500"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Upload Progress Bar */}
          {isUploading && (
            <div className="flex items-center gap-2 text-xs text-primary-600 animate-pulse">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Đang tải lên ({progress}%)...</span>
            </div>
          )}

          {/* Composer Input Area */}
          <div className="flex items-end gap-2">
            {/* Attachment Button */}
            <div className="relative">
              <Button
                ref={attachBtnRef}
                variant="ghost"
                size="icon"
                onClick={() => setIsAttachOpen(!isAttachOpen)}
                className="h-9 w-9 rounded-full text-slate-500 hover:text-primary-600 hover:bg-slate-100 dark:text-slate-400"
                title={t('chat.attachFile', 'Đính kèm tệp')}
              >
                <Plus className="h-5 w-5" />
              </Button>
              <AttachMenu
                isOpen={isAttachOpen}
                onClose={() => setIsAttachOpen(false)}
                onSelectFile={handleSelectFile}
                buttonRef={attachBtnRef}
              />
            </div>

            {/* Input Field */}
            <div className="flex-1 relative rounded-2xl bg-slate-100 dark:bg-slate-800 px-3 py-2 transition-all focus-within:ring-2 focus-within:ring-primary-500/20 focus-within:bg-white dark:focus-within:bg-slate-900 border border-transparent focus-within:border-primary-500/30">
              <textarea
                ref={textareaRef}
                value={content}
                onChange={handleTextChange}
                onKeyDown={handleKeyDown}
                placeholder={t('chat.typePlaceholder', 'Nhập tin nhắn...')}
                rows={1}
                className="w-full resize-none bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500 max-h-32 min-h-[24px]"
              />
            </div>

            {/* Emoji & Sticker & Voice Buttons */}
            <div className="flex items-center gap-0.5">
              <div className="relative">
                <Button
                  ref={emojiBtnRef}
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsEmojiOpen(!isEmojiOpen)}
                  className="h-9 w-9 rounded-full text-slate-500 hover:text-amber-500 dark:text-slate-400"
                  title="Biểu tượng cảm xúc"
                >
                  <Smile className="h-5 w-5" />
                </Button>
                <EmojiPicker
                  isOpen={isEmojiOpen}
                  onClose={() => setIsEmojiOpen(false)}
                  onSelectEmoji={(emoji) => setContent((prev) => prev + emoji)}
                  anchorRef={emojiBtnRef}
                />
              </div>

              <div className="relative">
                <Button
                  ref={stickerBtnRef}
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsStickerOpen(!isStickerOpen)}
                  className="h-9 w-9 rounded-full text-slate-500 hover:text-primary-600 dark:text-slate-400"
                  title="Nhãn dán"
                >
                  <Sticker className="h-5 w-5" />
                </Button>
                <StickerPanel
                  isOpen={isStickerOpen}
                  onClose={() => setIsStickerOpen(false)}
                  onSelectSticker={(url) => {
                    const clientMsgId = `cmsg-${Date.now()}`;
                    sendMessage({
                      clientMsgId,
                      content: 'Nhãn dán',
                      type: 'image',
                      attachments: [{ fileName: 'sticker.png', fileSize: 50000, mimeType: 'image/png', url }],
                    });
                  }}
                  anchorRef={stickerBtnRef}
                />
              </div>

              {!content.trim() && pendingAttachments.length === 0 ? (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsRecording(true)}
                  className="h-9 w-9 rounded-full text-slate-500 hover:text-rose-500 dark:text-slate-400"
                  title={t('chat.voiceRecord', 'Ghi âm')}
                >
                  <Mic className="h-5 w-5" />
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="icon"
                  onClick={handleSend}
                  disabled={isSendDisabled}
                  className="h-9 w-9 rounded-full shadow-sm"
                  title={t('chat.send', 'Gửi')}
                >
                  {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
