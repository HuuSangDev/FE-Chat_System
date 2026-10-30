import { useQuery } from '@tanstack/react-query';
import { usersApi } from './users.api';
import { queryKeys } from '../../lib/queryKeys';
import { useDebounce } from '../../hooks/useDebounce';

export function useUserSearch(searchQuery: string) {
  const debouncedQuery = useDebounce(searchQuery, 300);

  return useQuery({
    queryKey: queryKeys.users.search(debouncedQuery),
    queryFn: () => usersApi.searchUsers(debouncedQuery),
    enabled: debouncedQuery.trim().length >= 1,
  });
}
