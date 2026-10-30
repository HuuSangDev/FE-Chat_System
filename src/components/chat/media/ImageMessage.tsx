import React, { useState } from 'react';
import { Lightbox } from './Lightbox';
import type { Attachment } from '../../../types/message.types';

interface ImageMessageProps {
  attachment: Attachment;
}

export const ImageMessage: React.FC<ImageMessageProps> = ({ attachment }) => {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  return (
    <>
      <div
        onClick={() => setIsLightboxOpen(true)}
        className="group relative cursor-pointer overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800 max-w-xs transition-transform hover:opacity-95"
      >
        <img
          src={attachment.thumbnailUrl || attachment.url}
          alt={attachment.fileName}
          className="h-auto max-h-72 w-full object-cover transition-transform group-hover:scale-102"
          loading="lazy"
        />
      </div>

      <Lightbox
        isOpen={isLightboxOpen}
        onClose={() => setIsLightboxOpen(false)}
        imageUrl={attachment.url}
        alt={attachment.fileName}
      />
    </>
  );
};
