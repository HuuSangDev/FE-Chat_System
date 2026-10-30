import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { VideoViewer } from './VideoViewer';
import type { Attachment } from '../../../types/message.types';

interface VideoMessageProps {
  attachment: Attachment;
}

export const VideoMessage: React.FC<VideoMessageProps> = ({ attachment }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div
        onClick={() => setIsOpen(true)}
        className="group relative cursor-pointer overflow-hidden rounded-xl bg-slate-900 max-w-xs shadow-md"
      >
        <video
          src={attachment.url}
          className="h-auto max-h-60 w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs group-hover:scale-110 transition-transform">
            <Play className="h-6 w-6 fill-white ml-0.5" />
          </div>
        </div>
      </div>

      <VideoViewer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        videoUrl={attachment.url}
      />
    </>
  );
};
