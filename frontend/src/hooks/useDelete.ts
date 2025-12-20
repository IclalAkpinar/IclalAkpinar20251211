import { useState, useCallback } from 'react';
import { api } from '../services/api';
import { AxiosError } from 'axios';

interface UseDeleteResult<TResponse = void> {
  data: TResponse | null;
  loading: boolean;
  error: string | null;
  execute: (id?: string | number) => Promise<TResponse | null>;
  reset: () => void;
}

/**
 * DELETE isteği için hook
 * @param baseUrl - API endpoint (id opsiyonel olarak eklenir)
 */
export const useDelete = <TResponse = void>(
  baseUrl: string
): UseDeleteResult<TResponse> => {
  const [data, setData] = useState<TResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (id?: string | number): Promise<TResponse | null> => {
    setLoading(true);
    setError(null);

    try {
      const url = id !== undefined ? `${baseUrl}/${id}` : baseUrl;
      const response = await api.delete<TResponse>(url);
      setData(response.data);
      return response.data;
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string }>;
      const errorMessage = axiosError.response?.data?.message || axiosError.message || 'Silme işlemi başarısız';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [baseUrl]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, execute, reset };
};

