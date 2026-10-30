import React from 'react';
import { X } from 'lucide-react';
import { Button } from '../../ui';

interface VideoViewerProps {
  isOpen: boolean;
  onClose: () => void;
  videoUrl: string;
}

export const VideoViewer: React.FC<VideoViewerProps> = ({ isOpen, onClose, videoUrl }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in-0">
      <div className="absolute top-4 right-4 z-10">
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="rounded-full bg-white/10 text-white hover:bg-white/20"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      <video
        src={videoUrl}
        controls
        autoPlay
        className="max-h-[85vh] max-w-[90vw] rounded-xl shadow-2xl"
      />
    </div>
  );
};
