import { axiosClient } from '../../services/http/axiosClient';
import type { ApiResponse } from '../../types/api.types';
import type { Attachment } from '../../types/message.types';

export const uploadApi = {
  uploadFile: async (
    file: File,
    onProgress?: (percent: number) => void,
    signal?: AbortSignal,
  ): Promise<Attachment> => {
    const formData = new FormData();
    formData.append('file', file);

    const res = await axiosClient.post<ApiResponse<Attachment>>('/media/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      signal,
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress?.(percent);
        }
      },
    });

    return res.data.data;
  },
};
