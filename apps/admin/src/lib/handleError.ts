import axios from 'axios';

export interface ApiErrorPayload {
  message: string;
  statusCode?: number;
  details?: unknown;
}

export function handleError(error: unknown): ApiErrorPayload {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as any;
    const message =
      (Array.isArray(data?.message) ? data.message.join(', ') : data?.message) ||
      error.message ||
      'An unexpected API error occurred';
    return {
      message,
      statusCode: error.response?.status,
      details: data,
    };
  }

  if (error instanceof Error) {
    return { message: error.message };
  }

  return { message: typeof error === 'string' ? error : 'An unexpected error occurred' };
}
