import useSWR from 'swr';
import { baseAxios } from '../../api';

interface Props {
  apiUrl: string;
}

export const useSwrFetcher = ({ apiUrl }: Props) => {
  const fetcher = async (url: string) => {
    const { data } = await baseAxios.get(url);
    return data.data;
  };

  const { data, error, isLoading, isValidating } = useSWR(apiUrl, fetcher);

  return { data, error, isLoading, isValidating };
};

export default useSwrFetcher;
