import React from 'react';
import { useTranslation } from 'react-i18next';
import { Sun, Moon, Laptop, Globe, LogOut, KeyRound } from 'lucide-react';
import { AppShell } from '../../components/layout/AppShell';
import { Button } from '../../components/ui';
import { useUiStore } from '../../stores/uiStore';
import { useAuthStore } from '../../stores/authStore';
import { useNavigate } from 'react-router-dom';

export const SettingsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const handleLanguageChange = (lang: string) => {
    void i18n.changeLanguage(lang);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <AppShell>
      <div className="flex h-full w-full flex-col bg-white dark:bg-slate-900 overflow-y-auto">
        <header className="flex h-16 items-center border-b border-slate-200 px-6 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            {t('settings.title', 'Cài đặt hệ thống')}
          </h2>
        </header>

        <div className="p-6 max-w-2xl space-y-8">
          {/* Theme Mode */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
              {t('settings.appearance', 'Giao diện hiển thị')}
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all cursor-pointer ${
                  theme === 'light'
                    ? 'border-primary-500 bg-primary-50/70 text-primary-700 ring-2 ring-primary-500/20 font-semibold shadow-xs dark:bg-primary-950/40 dark:text-primary-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Sun className="h-5 w-5 mb-2" />
                <span className="text-xs">{t('settings.themeLight', 'Sáng')}</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all cursor-pointer ${
                  theme === 'dark'
                    ? 'border-primary-500 bg-primary-50/70 text-primary-700 ring-2 ring-primary-500/20 font-semibold shadow-xs dark:bg-primary-950/40 dark:text-primary-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Moon className="h-5 w-5 mb-2" />
                <span className="text-xs">{t('settings.themeDark', 'Tối')}</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme('system')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border transition-all cursor-pointer ${
                  theme === 'system'
                    ? 'border-primary-500 bg-primary-50/70 text-primary-700 ring-2 ring-primary-500/20 font-semibold shadow-xs dark:bg-primary-950/40 dark:text-primary-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Laptop className="h-5 w-5 mb-2" />
                <span className="text-xs">{t('settings.themeSystem', 'Hệ thống')}</span>
              </button>
            </div>
          </div>

          {/* Language Switch */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
              {t('settings.language', 'Ngôn ngữ')}
            </h3>
            <div className="flex items-center gap-3">
              <Button
                variant={i18n.language === 'vi' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleLanguageChange('vi')}
              >
                <Globe className="h-4 w-4 mr-1.5" />
                <span>Tiếng Việt</span>
              </Button>
              <Button
                variant={i18n.language === 'en' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleLanguageChange('en')}
              >
                <Globe className="h-4 w-4 mr-1.5" />
                <span>English</span>
              </Button>
            </div>
          </div>

          {/* Password Security link */}
          <div className="space-y-3">
            <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100">
              Tài khoản & Bảo mật
            </h3>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => navigate('/profile')}>
                <KeyRound className="h-4 w-4 mr-1.5" />
                <span>Xem hồ sơ & Đổi mật khẩu</span>
              </Button>
            </div>
          </div>

          {/* Logout Section */}
          <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
            <Button
              variant="danger"
              size="md"
              onClick={handleLogout}
              className="gap-2"
            >
              <LogOut className="h-4 w-4" />
              <span>{t('settings.logout', 'Đăng xuất tài khoản')}</span>
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default SettingsPage;
