import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { Input, Button } from '../../components/ui';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { forgotPasswordSchema, type ForgotPasswordFormData } from '../../schemas/auth.schema';

export const ForgotPasswordPage: React.FC = () => {
  const { t } = useTranslation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = (_data: ForgotPasswordFormData) => {
    toast.success('Liên kết khôi phục mật khẩu đã được gửi vào hòm thư của bạn.');
  };

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t('auth.forgotPasswordTitle', 'Khôi phục mật khẩu')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('auth.forgotPasswordSubtitle', 'Nhập email của bạn để nhận liên kết đặt lại mật khẩu.')}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label={t('auth.email', 'Địa chỉ Email')}
            type="email"
            placeholder="you@example.com"
            leftIcon={<Mail className="h-4 w-4" />}
            error={errors.email?.message ? t(errors.email.message) : undefined}
            {...register('email')}
          />

          <Button
            type="submit"
            variant="primary"
            className="w-full mt-2"
            isLoading={isSubmitting}
          >
            {t('auth.sendResetLink', 'Gửi liên kết khôi phục')}
          </Button>
        </form>

        <div className="text-center text-xs">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t('auth.backToLogin', 'Quay lại đăng nhập')}</span>
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
