import React from 'react';
import { Phone, PhoneOff, Video } from 'lucide-react';
import { useUiStore } from '../../stores/uiStore';
import { Avatar } from '../ui';

export const IncomingCallDialog: React.FC = () => {
  const incomingCall = useUiStore((s) => s.incomingCall);
  const setIncomingCall = useUiStore((s) => s.setIncomingCall);

  if (!incomingCall.isOpen) return null;

  const handleDecline = () => {
    setIncomingCall({ isOpen: false });
  };

  const handleAccept = () => {
    // In real app, starts WebRTC session
    setIncomingCall({ isOpen: false });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in-0">
      <div className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900 text-center flex flex-col items-center">
        {/* Pulsing Avatar */}
        <div className="relative my-4">
          <span className="absolute -inset-3 rounded-full bg-primary-500/20 animate-ping" />
          <Avatar
            src={incomingCall.callerAvatar}
            name={incomingCall.callerName ?? 'Caller'}
            size="xl"
          />
        </div>

        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
          {incomingCall.callerName ?? 'Cuộc gọi đến'}
        </h3>
        <p className="text-xs text-slate-400 mt-1">
          Đang gọi {incomingCall.callType === 'video' ? 'Video...' : 'Thoại...'}
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex items-center justify-center gap-8 w-full">
          {/* Decline */}
          <button
            onClick={handleDecline}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-600 text-white shadow-lg shadow-rose-600/30 hover:bg-rose-700 transition-transform hover:scale-105 active:scale-95"
            title="Từ chối"
          >
            <PhoneOff className="h-6 w-6" />
          </button>

          {/* Accept */}
          <button
            onClick={handleAccept}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-700 transition-transform hover:scale-105 active:scale-95"
            title="Chấp nhận"
          >
            {incomingCall.callType === 'video' ? (
              <Video className="h-6 w-6" />
            ) : (
              <Phone className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
