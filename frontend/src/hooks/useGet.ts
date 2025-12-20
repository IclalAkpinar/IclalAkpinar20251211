import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../services/api';
import { AxiosError } from 'axios';

interface UseGetOptions<T> {
  /** Otomatik olarak veri çek (default: true) */
  autoFetch?: boolean;
  /** Bağımlılık dizisi - değiştiğinde yeniden çeker */
  deps?: unknown[];
  /** Varsayılan değer */
  initialData?: T;
  /** Önbellek süresi (ms) - 0 = önbellek yok */
  cacheTime?: number;
}

interface UseGetResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  setData: (data: T | null) => void;
}

/**
 * GET isteği için hook
 * 
 * Kullanım 1: Service fonksiyonu ile (ÖNERİLEN)
 *   const { data } = useGet(() => accountService.getMyAccounts())
 * 
 * Kullanım 2: URL string ile (Basit durumlar için)
 *   const { data } = useGet('/accounts')
 */
export const useGet = <T = unknown>(
  urlOrService: string | (() => Promise<T>),
  options: UseGetOptions<T> = {}
): UseGetResult<T> => {
  const { autoFetch = true, deps = [], initialData = null, cacheTime = 0 } = options;
  
  const [data, setData] = useState<T | null>(initialData);
  const [loading, setLoading] = useState(autoFetch);
  const [error, setError] = useState<string | null>(null);
  const cacheRef = useRef<{ data: T; timestamp: number } | null>(null);
  const fetchedRef = useRef(false);

  const fetchData = useCallback(async () => {
    // Önbellek kontrolü
    if (cacheTime > 0 && cacheRef.current) {
      const now = Date.now();
      if (now - cacheRef.current.timestamp < cacheTime) {
        setData(cacheRef.current.data);
        setLoading(false);
        return;
      }
    }

    setLoading(true);
    setError(null);

    try {
      let result: T;
      
      // Service fonksiyonu mu yoksa URL string mi?
      if (typeof urlOrService === 'function') {
        // Service fonksiyonunu çağır
        result = await urlOrService();
      } else {
        // URL string'den istek yap
        const response = await api.get<T>(urlOrService);
        result = response.data;
      }
      
      setData(result);
      
      // Önbelleğe kaydet
      if (cacheTime > 0) {
        cacheRef.current = { data: result, timestamp: Date.now() };
      }
    } catch (err) {
      const axiosError = err as AxiosError<{ message?: string }>;
      setError(axiosError.response?.data?.message || axiosError.message || 'Veri yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  }, [urlOrService, cacheTime]);

  useEffect(() => {
    if (autoFetch && !fetchedRef.current) {
      fetchedRef.current = true;
      fetchData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFetch, fetchData, ...deps]);

  const refetch = useCallback(async () => {
    // Önbelleği temizle ve yeniden çek
    cacheRef.current = null;
    await fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch, setData };
};
