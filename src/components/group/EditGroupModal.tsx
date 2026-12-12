import React, { useEffect, useState } from 'react';
import { Modal, Input, Button } from '../ui';
import { useUpdateGroup } from '../../features/conversations/useUpdateGroup';
import type { AddMemberPolicy, Conversation } from '../../types/conversation.types';

export type EditGroupModalProps = {
  /**
   * Controls modal visibility.
   * @defaultValue false
   */
  isOpen: boolean;
  /**
   * Callback invoked when closing the modal.
   */
  onClose: () => void;
  /**
   * Group conversation being edited.
   */
  conversation: Conversation;
};

export const EditGroupModal = ({ isOpen, onClose, conversation }: EditGroupModalProps) => {
  const [name, setName] = useState(conversation.title);
  const [description, setDescription] = useState(conversation.description ?? '');
  const [avatar, setAvatar] = useState(conversation.avatarUrl ?? '');
  const [addMemberPolicy, setAddMemberPolicy] = useState<AddMemberPolicy>(
    conversation.addMemberPolicy ?? 'ADMIN_ONLY',
  );

  useEffect(() => {
    if (isOpen) {
      setName(conversation.title);
      setDescription(conversation.description ?? '');
      setAvatar(conversation.avatarUrl ?? '');
      setAddMemberPolicy(conversation.addMemberPolicy ?? 'ADMIN_ONLY');
    }
  }, [isOpen, conversation]);

  const { mutate: updateGroup, isPending } = useUpdateGroup(conversation.id, onClose);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    updateGroup({
      name: trimmedName,
      description: description.trim(),
      avatar: avatar.trim() || undefined,
      addMemberPolicy,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Chỉnh sửa thông tin nhóm"
      description="Cập nhật tên, mô tả, ảnh đại diện và quyền thêm thành viên của nhóm."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Tên nhóm"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nhập tên nhóm..."
          required
        />

        <Input
          label="URL ảnh đại diện (tùy chọn)"
          value={avatar}
          onChange={(e) => setAvatar(e.target.value)}
          placeholder="https://..."
        />

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Mô tả nhóm
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Nhập mô tả nhóm..."
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Quyền thêm thành viên
          </label>
          <select
            value={addMemberPolicy}
            onChange={(e) => setAddMemberPolicy(e.target.value as AddMemberPolicy)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="ADMIN_ONLY">Chỉ Chủ nhóm &amp; Quản trị viên</option>
            <option value="ALL_MEMBERS">Tất cả thành viên trong nhóm</option>
          </select>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>
            Hủy
          </Button>
          <Button variant="primary" type="submit" isLoading={isPending} disabled={!name.trim()}>
            Lưu thay đổi
          </Button>
        </div>
      </form>
    </Modal>
  );
};
