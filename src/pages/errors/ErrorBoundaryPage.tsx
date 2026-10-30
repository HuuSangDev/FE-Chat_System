import React from 'react';
import { useRouteError, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui';

export const ErrorBoundaryPage: React.FC = () => {
  const error = useRouteError() as Error | undefined;
  const navigate = useNavigate();

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-slate-50 p-6 text-center dark:bg-slate-900">
      <div className="max-w-md rounded-2xl bg-white p-8 shadow-xl dark:bg-slate-800">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Lỗi định tuyến</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {error?.message || 'Không thể tải nội dung trang này.'}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="primary" onClick={() => navigate('/chats')}>
            Quay lại trang chính
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ErrorBoundaryPage;
