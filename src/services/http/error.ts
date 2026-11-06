import axios, { type AxiosError } from 'axios';
import type { ApiError } from '../../types/api.types';

export function normalizeError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ message?: string; code?: string | number; fieldErrors?: Record<string, string> }>;
    const data = axiosError.response?.data;

    return {
      code: data?.code ?? axiosError.code ?? 'ERR_UNKNOWN',
      message: data?.message ?? axiosError.message ?? 'Đã xảy ra lỗi kết nối',
      fieldErrors: data?.fieldErrors,
      status: axiosError.response?.status ?? 500,
    };
  }

  if (error instanceof Error) {
    return {
      code: 'ERR_CLIENT',
      message: error.message,
      status: 400,
    };
  }

  return {
    code: 'ERR_UNKNOWN',
    message: 'Lỗi không xác định',
    status: 500,
  };
}
