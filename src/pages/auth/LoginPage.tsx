import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Lock } from 'lucide-react';
import { Input, Button } from '../../components/ui';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { loginSchema, type LoginFormData } from '../../schemas/auth.schema';
import { useLogin } from '../../features/auth/useLogin';

export const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const { mutate: login, isPending } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const getErrorMessage = (msg?: string) => {
    if (!msg) return undefined;
    if (msg.startsWith('auth.')) {
      return t(msg.replace('auth.', ''), { ns: 'auth' });
    }
    return t(msg);
  };

  const onSubmit = (data: LoginFormData) => {
    login(data);
  };

  return (
    <AuthLayout>
      <div className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t('auth.loginTitle', 'Đăng nhập vào ChatSystem')}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('auth.loginSubtitle', 'Chào mừng bạn quay trở lại! Kết nối cùng mọi người.')}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
            placeholder="••••••••"
            leftIcon={<Lock className="h-4 w-4" />}
            error={getErrorMessage(errors.password?.message)}
            {...register('password')}
          />

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 cursor-pointer select-none text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                className="rounded border-slate-300 text-primary-600 focus:ring-primary-500 dark:border-slate-700"
                {...register('rememberMe')}
              />
              <span>{t('auth.rememberMe', 'Ghi nhớ đăng nhập')}</span>
            </label>

            <Link
              to="/forgot-password"
              className="font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400"
            >
              {t('auth.forgotPassword', 'Quên mật khẩu?')}
            </Link>
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full mt-2"
            isLoading={isPending}
          >
            {t('auth.loginButton', 'Đăng nhập')}
          </Button>
        </form>

        <div className="text-center text-xs text-slate-500">
          <span>{t('auth.noAccount', 'Chưa có tài khoản?')} </span>
          <Link
            to="/register"
            className="font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400"
          >
            {t('auth.registerButton', 'Đăng ký tài khoản')}
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
};

export default LoginPage;
