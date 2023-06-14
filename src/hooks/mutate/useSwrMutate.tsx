import useSWR from 'swr';
import { baseAxios } from '../../api';
interface Props {
  apiUrl: string;
  res: any;
}
export const useSwrMutate = ({ apiUrl, res }: Props) => {
  const fetcher = async (url: string) => {
    const { data } = await baseAxios.post(url, res);
    console.log(res);
    return data.data;
  };
  const swr = useSWR(apiUrl, fetcher);

  /**
   * @function onMutate refresh를 위한 event
   */
  const handleUpdateData = async (newRes: any) => {
    try {
      const res = await baseAxios.post(apiUrl, newRes);
      swr.mutate(apiUrl, res.data);
    } catch (error) {
      console.error('Error updating data:', error);
    }
  };
  return { ...swr, handleUpdateData };
};

export default useSwrMutate;
