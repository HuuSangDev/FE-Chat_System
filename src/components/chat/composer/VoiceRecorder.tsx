import React, { useState, useEffect, useRef } from 'react';
import { Mic, Trash2, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../ui';
import { formatDuration } from '../../../lib/dateFormat';

interface VoiceRecorderProps {
  isRecording: boolean;
  onCancel: () => void;
  onSend: (durationSeconds: number) => void;
}

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  isRecording,
  onCancel,
  onSend,
}) => {
  const { t } = useTranslation();
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (isRecording) {
      setSeconds(0);
      intervalRef.current = window.setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRecording]);

  if (!isRecording) return null;

  return (
    <div className="flex h-14 items-center justify-between border-t border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-slate-900 select-none animate-in fade-in-0">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
          <Mic className="h-4 w-4 animate-pulse" />
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
          <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
            {formatDuration(seconds)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onCancel}
          className="text-slate-500 hover:text-rose-600"
        >
          <Trash2 className="h-4 w-4 mr-1" />
          <span>{t('chat.cancelRecord', 'Hủy')}</span>
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={() => onSend(seconds)}
          className="rounded-full px-4"
        >
          <Send className="h-4 w-4 mr-1" />
          <span>{t('chat.send', 'Gửi')}</span>
        </Button>
      </div>
    </div>
  );
};
