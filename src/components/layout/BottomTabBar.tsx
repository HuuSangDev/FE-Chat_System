import React from 'react';
import { MessageSquare, Phone, Users, UserCheck, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUiStore, type MainTab } from '../../stores/uiStore';
import { Badge } from '../ui';
import { cn } from '../../lib/cn';

export const BottomTabBar: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = useUiStore((s) => s.activeTab);
  const setActiveTab = useUiStore((s) => s.setActiveTab);

  const tabs: Array<{
    id: MainTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    path: string;
    badge?: number;
  }> = [
    { id: 'chats', label: t('tabs.chats', 'Tin nhắn'), icon: MessageSquare, path: '/chats' },
    { id: 'calls', label: t('tabs.calls', 'Cuộc gọi'), icon: Phone, path: '/calls' },
    { id: 'users', label: t('tabs.users', 'Danh bạ'), icon: UserCheck, path: '/users' },
    { id: 'groups', label: t('tabs.groups', 'Nhóm'), icon: Users, path: '/groups' },
    { id: 'settings', label: t('tabs.settings', 'Cài đặt'), icon: Settings, path: '/settings' },
  ];

  const handleTabClick = (tabId: MainTab, path: string) => {
    setActiveTab(tabId);
    navigate(path);
  };

  return (
    <nav className="flex items-center justify-around border-t border-slate-200 bg-white py-2 px-1 dark:border-slate-800 dark:bg-slate-900 select-none">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id || location.pathname.startsWith(tab.path);

        return (
          <button
            key={tab.id}
            onClick={() => handleTabClick(tab.id, tab.path)}
            className={cn(
              'group relative flex flex-1 flex-col items-center justify-center py-1 text-xs transition-colors rounded-lg',
              isActive
                ? 'text-primary-600 font-bold dark:text-primary-400'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200',
            )}
            title={tab.label}
          >
            <div className="relative">
              <Icon className={cn('h-5 w-5 transition-transform group-hover:scale-110', isActive && 'stroke-[2.5px]')} />
              {tab.badge !== undefined && tab.badge > 0 && (
                <Badge
                  variant="danger"
                  count={tab.badge}
                  className="absolute -top-1.5 -right-2 text-[10px] px-1 h-4 min-w-[16px]"
                />
              )}
            </div>
            <span className="mt-1 text-[11px] truncate">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
