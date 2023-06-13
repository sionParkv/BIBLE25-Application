import useSWR from 'swr';
import { baseAxios } from '../../api';
interface Props {
  apiUrl: string;
  res: any;
}
export const useSwrMutate = ({ apiUrl, res }: Props) => {
  const fetcher = async (url: string) => {
    const { data } = await baseAxios.post(url, res);
    return data.data;
  };
  const { data, error, isLoading, isValidating, mutate } = useSWR(apiUrl, fetcher);

  /**
   * @function onMutate refresh를 위한 event
   */
  const onMutate = async () => {
    await mutate({});
  };

  return { data, error, isLoading, isValidating, onMutate };
};

export default useSwrMutate;
