import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal, Input, Button, Avatar } from '../ui';
import { createGroupSchema, type CreateGroupFormData } from '../../schemas/group.schema';
import { useCreateGroup } from '../../features/conversations/useCreateGroup';
import { useUserSearch } from '../../features/users/useUserSearch';
import { Check } from 'lucide-react';

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({ isOpen, onClose }) => {
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [userQuery, setUserQuery] = useState('');

  const { data: searchResults } = useUserSearch(userQuery);
  const { mutate: createGroup, isPending } = useCreateGroup(onClose);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
  } = useForm<CreateGroupFormData>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: {
      title: '',
      description: '',
      memberIds: [],
    },
  });

  const toggleUserSelection = (userId: string) => {
    const updated = selectedUserIds.includes(userId)
      ? selectedUserIds.filter((id) => id !== userId)
      : [...selectedUserIds, userId];

    setSelectedUserIds(updated);
    setValue('memberIds', updated, { shouldValidate: true });
  };

  const onSubmit = (data: CreateGroupFormData) => {
    createGroup(data);
    reset();
    setSelectedUserIds([]);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tạo nhóm trò chuyện mới"
      description="Thêm bạn bè và đồng nghiệp vào nhóm để cùng trao đổi"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Tên nhóm"
          placeholder="Ví dụ: Team Frontend Project..."
          error={errors.title?.message}
          {...register('title')}
        />

        <Input
          label="Mô tả nhóm (tùy chọn)"
          placeholder="Mục đích của nhóm..."
          error={errors.description?.message}
          {...register('description')}
        />

        {/* Member selector */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Chọn thành viên ({selectedUserIds.length} đã chọn)
          </label>
          <input
            type="text"
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
            placeholder="Tìm kiếm theo tên người dùng..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />

          {errors.memberIds && (
            <p className="text-xs text-rose-500 font-medium">Vui lòng chọn ít nhất 1 thành viên</p>
          )}

          <div className="max-h-48 overflow-y-auto space-y-1 rounded-lg border border-slate-200 p-2 dark:border-slate-800">
            {(searchResults ?? []).map((user) => {
              const isSelected = selectedUserIds.includes(user.id);
              return (
                <div
                  key={user.id}
                  onClick={() => toggleUserSelection(user.id)}
                  className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-primary-50 text-primary-900 dark:bg-primary-950/60 dark:text-primary-100'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Avatar src={user.avatarUrl} name={user.name} size="xs" />
                    <span className="text-xs font-medium">{user.name}</span>
                  </div>
                  {isSelected && <Check className="h-4 w-4 text-primary-600" />}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" type="button" onClick={onClose}>
            Hủy
          </Button>
          <Button variant="primary" type="submit" isLoading={isPending}>
            Tạo nhóm
          </Button>
        </div>
      </form>
    </Modal>
  );
};
