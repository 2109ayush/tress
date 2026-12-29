import useSWR from 'swr';

// Mock SWR implementation for demo - in production, use actual SWR
const useFetch = (url: string, interval = 30000) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();

    const intervalId = setInterval(fetchData, interval);

    return () => clearInterval(intervalId);
  }, [url]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const result = await response.json();
      setData(result);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch data');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error };
};

export const useNifty50 = () => {
  return useFetch('/api/index/nifty50', 60000);
};

export const useBankNifty = () => {
  return useFetch('/api/index/bank-nifty', 60000);
};

export const useReversalAlerts = () => {
  return useFetch('/api/reversal/alerts', 15000);
};

export const useReversalStream = () => {
  return useFetch('/api/reversal/stream', 30000);
};

export const useHistoricalData = (
  symbol: string,
  timeframe: '1m' | '5m' | '15m' | '1H' | '1D'
) => {
  return useFetch(`/api/historical/${symbol}/${timeframe}`, 120000);
};

export const useFiidiiData = () => {
  return useFetch('/api/fii-dii', 60000);
};

export const useOiChange = (symbol: string) => {
  return useFetch(`/api/oi-change/${symbol}`, 30000);
};

export const useOptionsChain = (symbol: string) => {
  return useFetch(`/api/options/chain/${symbol}`, 30000);
};

export const useVwapData = (symbol: string) => {
  return useFetch(`/api/vwap/${symbol}`, 10000);
};

export const useSectorData = () => {
  return useFetch('/api/sectors', 30000);
};