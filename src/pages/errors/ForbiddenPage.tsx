import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui';

export const ForbiddenPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-slate-50 p-6 text-center dark:bg-slate-900 select-none">
      <h1 className="text-8xl font-black text-rose-500/30">403</h1>
      <h2 className="mt-4 text-2xl font-bold text-slate-800 dark:text-slate-100">
        Truy cập bị từ chối
      </h2>
      <p className="mt-2 text-sm text-slate-500 max-w-sm">
        Bạn không có quyền truy cập vào nội dung này.
      </p>
      <Button
        variant="primary"
        className="mt-6"
        onClick={() => navigate('/chats')}
      >
        Về trang tin nhắn
      </Button>
    </div>
  );
};

export default ForbiddenPage;
