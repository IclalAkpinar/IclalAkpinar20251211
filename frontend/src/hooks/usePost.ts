import { useState, useCallback } from 'react';
import { api } from '../services/api';
import { AxiosError } from 'axios';

interface UsePostResult<TResponse, TRequest = unknown> {
  data: TResponse | null;
  loading: boolean;
  error: string | null;
  execute: (requestData: TRequest) => Promise<TResponse | null>;
  reset: () => void;
}

/**
 * POST isteği için hook
 * 
 * Kullanım 1: Service fonksiyonu ile (ÖNERİLEN)
 *   const { execute } = usePost((data) => accountService.createAccount(data))
 * 
 * Kullanım 2: URL string ile (Basit durumlar için)
 *   const { execute } = usePost('/accounts')
 */
export const usePost = <TResponse = unknown, TRequest = unknown>(
  urlOrService: string | ((data: TRequest) => Promise<TResponse>)
): UsePostResult<TResponse, TRequest> => {
  const [data, setData] = useState<TResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = useCallback(async (requestData: TRequest): Promise<TResponse | null> => {
    setLoading(true);
    setError(null);

    try {
      let result: TResponse;
      
      // Service fonksiyonu mu yoksa URL string mi?
      if (typeof urlOrService === 'function') {
        // Service fonksiyonunu çağır
        result = await urlOrService(requestData);
      } else {
        // URL string'den istek yap
        const response = await api.post<TResponse>(urlOrService, requestData);
        result = response.data;
      }
      
      setData(result);
      return result;
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string }>;
      const errorMessage = axiosError.response?.data?.message || axiosError.message || 'İşlem başarısız';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, [urlOrService]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, execute, reset };
};
