import React, { useState } from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff, MonitorUp } from 'lucide-react';
import { Avatar } from '../ui';

interface CallScreenProps {
  callerName: string;
  callerAvatar?: string;
  isVideo?: boolean;
  onHangup: () => void;
}

export const CallScreen: React.FC<CallScreenProps> = ({
  callerName,
  callerAvatar,
  isVideo = false,
  onHangup,
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(!isVideo);

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between bg-slate-950 p-6 text-white">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-300">{callerName}</span>
        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-mono">00:45</span>
      </div>

      {/* Center Video / Avatar Area */}
      <div className="flex flex-1 items-center justify-center">
        {isVideoOff ? (
          <Avatar src={callerAvatar} name={callerName} size="xl" className="h-32 w-32 text-4xl" />
        ) : (
          <div className="relative h-full w-full max-h-[70vh] rounded-2xl bg-slate-900 overflow-hidden flex items-center justify-center border border-slate-800">
            <span className="text-xs text-slate-500">Video Stream Stream Placeholder</span>
          </div>
        )}
      </div>

      {/* Bottom Controls */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={() => setIsMuted(!isMuted)}
          className={`flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
            isMuted ? 'bg-rose-600' : 'bg-slate-800 hover:bg-slate-700'
          }`}
        >
          {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </button>

        <button
          onClick={() => setIsVideoOff(!isVideoOff)}
          className={`flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
            isVideoOff ? 'bg-rose-600' : 'bg-slate-800 hover:bg-slate-700'
          }`}
        >
          {isVideoOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
        </button>

        <button
          className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-800 hover:bg-slate-700"
        >
          <MonitorUp className="h-5 w-5" />
        </button>

        <button
          onClick={onHangup}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-600 hover:bg-rose-700"
        >
          <PhoneOff className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};
