import React, { useEffect } from 'react';
import { X, Download } from 'lucide-react';
import { Button } from '../../ui';

interface LightboxProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  alt?: string;
}

export const Lightbox: React.FC<LightboxProps> = ({ isOpen, onClose, imageUrl, alt }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in-0">
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <a
          href={imageUrl}
          download
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition-colors"
          title="Tải về"
        >
          <Download className="h-5 w-5" />
        </a>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="rounded-full bg-white/10 text-white hover:bg-white/20"
          title="Đóng"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      <img
        src={imageUrl}
        alt={alt ?? 'Lightbox'}
        className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg shadow-2xl"
      />
    </div>
  );
};
