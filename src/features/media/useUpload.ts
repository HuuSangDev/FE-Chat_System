import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { uploadApi } from './upload.api';
import type { Attachment } from '../../types/message.types';

export function useUpload() {
  const [progress, setProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const upload = async (file: File): Promise<Attachment | null> => {
    setIsUploading(true);
    setProgress(0);
    abortControllerRef.current = new AbortController();

    try {
      const attachment = await uploadApi.uploadFile(
        file,
        (percent) => setProgress(percent),
        abortControllerRef.current.signal,
      );
      setIsUploading(false);
      setProgress(100);
      return attachment;
    } catch (err: unknown) {
      setIsUploading(false);
      setProgress(0);
      if (err instanceof Error && err.name === 'CanceledError') {
        toast.info('Đã hủy tải tệp lên');
      } else {
        toast.error('Tải tệp lên thất bại');
      }
      return null;
    }
  };

  const cancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  };

  return {
    upload,
    cancel,
    progress,
    isUploading,
  };
}
