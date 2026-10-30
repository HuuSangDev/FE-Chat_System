import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User, Mail, Lock } from 'lucide-react';
import { Input, Button } from '../../components/ui';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { registerSchema, type RegisterFormData } from '../../schemas/auth.schema';
import { useRegister } from '../../features/auth/useRegister';

export const RegisterPage: React.FC = () => {
  const { t } = useTranslation();
  const { mutate: registerUser, isPending } = useRegister();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const getErrorMessage = (msg?: string) => {
    if (!msg) return undefined;
    if (msg.startsWith('auth.')) {
      return t(msg.replace('auth.', ''), { ns: 'auth' });
    }
    return t(msg);
  };

  const onSubmit = (data: RegisterFormData) => {
    registerUser(data);
  };

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t('auth.registerTitle', 'Tạo tài khoản mới')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('auth.registerSubtitle', 'Bắt đầu cuộc trò chuyện dễ dàng chỉ trong vài giây.')}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label={t('auth.name', 'Họ và tên')}
            placeholder="Nguyễn Văn A"
            leftIcon={<User className="h-4 w-4" />}
            error={getErrorMessage(errors.name?.message)}
            {...register('name')}
          />

          <Input
            label={t('auth.email', 'Địa chỉ Email')}
            type="email"
            placeholder="you@example.com"
            leftIcon={<Mail className="h-4 w-4" />}
            error={getErrorMessage(errors.email?.message)}
            {...register('email')}
          />

          <Input
            label={t('auth.password', 'Mật khẩu')}
            type="password"
            placeholder="Tối thiểu 8 ký tự, 1 hoa, 1 số"
            leftIcon={<Lock className="h-4 w-4" />}
            error={getErrorMessage(errors.password?.message)}
            {...register('password')}
          />

          <Input
            label={t('auth.confirmPassword', 'Xác nhận mật khẩu')}
            type="password"
            placeholder="Nhập lại mật khẩu"
            leftIcon={<Lock className="h-4 w-4" />}
            error={getErrorMessage(errors.confirmPassword?.message)}
            {...register('confirmPassword')}
          />

          <Button
            type="submit"
            variant="primary"
            className="w-full mt-2"
            isLoading={isPending}
          >
            {t('auth.registerButton', 'Đăng ký tài khoản')}
          </Button>
        </form>

        <div className="text-center text-xs text-slate-500">
          <span>{t('auth.haveAccount', 'Đã có tài khoản?')} </span>
          <Link
            to="/login"
            className="font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
          >
            {t('auth.loginButton', 'Đăng nhập')}
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};

export default RegisterPage;
