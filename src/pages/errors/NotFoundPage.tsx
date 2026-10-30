import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-slate-50 p-6 text-center dark:bg-slate-900 select-none">
      <h1 className="text-8xl font-black text-primary-500/30">404</h1>
      <h2 className="mt-4 text-2xl font-bold text-slate-800 dark:text-slate-100">
        Không tìm thấy trang
      </h2>
      <p className="mt-2 text-sm text-slate-500 max-w-sm">
        Đường dẫn bạn yêu cầu không tồn tại hoặc đã được chuyển sang địa chỉ khác.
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

export default NotFoundPage;
