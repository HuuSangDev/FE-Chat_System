import { axiosClient } from '../../services/http/axiosClient';
import type { ApiResponse } from '../../types/api.types';
import type { Call } from '../../types/call.types';

export const callsApi = {
  getCallHistory: async (): Promise<Call[]> => {
    try {
      const res = await axiosClient.get<ApiResponse<Call[]>>('/calls/history');
      return res.data.result || res.data.data || [];
    } catch {
      return [];
    }
  },

  initiateCall: async (receiverId: string, type: 'audio' | 'video'): Promise<Call> => {
    const res = await axiosClient.post<ApiResponse<Call>>('/calls/initiate', {
      receiverId,
      type,
    });
    return res.data.data;
  },
};
