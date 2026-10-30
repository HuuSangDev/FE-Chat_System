import React from 'react';
import { MessageSquareText } from 'lucide-react';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-slate-50 p-4 dark:bg-slate-950 sm:p-6 lg:p-8">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Logo & Title */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-lg shadow-primary-500/30">
            <MessageSquareText className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            ChatSystem
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Hệ thống trò chuyện thời gian thực hiện đại & bảo mật
          </p>
        </div>

        {/* Auth Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none sm:p-8">
          {children}
        </div>

        {/* Footer info */}
        <div className="text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} ChatSystem Team. All rights reserved.
        </div>
      </div>
    </div>
  );
};
