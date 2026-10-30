import { useQuery } from '@tanstack/react-query';
import { callsApi } from './calls.api';
import { queryKeys } from '../../lib/queryKeys';

export function useCallHistory() {
  return useQuery({
    queryKey: queryKeys.calls.history(),
    queryFn: () => callsApi.getCallHistory(),
  });
}
