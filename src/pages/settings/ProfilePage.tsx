import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Input, Button, Avatar } from '../../components/ui';
import { AppShell } from '../../components/layout/AppShell';
import { useAuthStore } from '../../stores/authStore';
import { useProfile } from '../../features/users/useProfile';
import { updateProfileSchema, type UpdateProfileFormData } from '../../schemas/profile.schema';

export const ProfilePage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { updateProfile, isUpdating } = useProfile();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateProfileFormData>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user?.name ?? '',
      bio: user?.bio ?? '',
      phoneNumber: user?.phoneNumber ?? '',
    },
  });

  const onSubmit = (data: UpdateProfileFormData) => {
    updateProfile(data);
  };

  return (
    <AppShell>
      <div className="flex h-full w-full flex-col bg-white dark:bg-slate-900 overflow-y-auto">
        <header className="flex h-16 items-center gap-3 border-b border-slate-200 px-6 dark:border-slate-800">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/settings')}
            className="h-8 w-8 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100"
            title="Quay lại cài đặt"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            Hồ sơ cá nhân
          </h2>
        </header>

        <div className="p-6 max-w-xl space-y-6">
          <div className="flex items-center gap-4">
            <Avatar src={user?.avatarUrl} name={user?.name} size="xl" />
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                {user?.name}
              </h3>
              <p className="text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Họ và tên"
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="Số điện thoại"
              placeholder="+84..."
              error={errors.phoneNumber?.message}
              {...register('phoneNumber')}
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Tiểu sử (Bio)
              </label>
              <textarea
                rows={3}
                placeholder="Giới thiệu bản thân..."
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                {...register('bio')}
              />
            </div>

            <Button type="submit" variant="primary" isLoading={isUpdating}>
              {t('save', 'Lưu thay đổi')}
            </Button>
          </form>
        </div>
      </div>
    </AppShell>
  );
};

export default ProfilePage;
