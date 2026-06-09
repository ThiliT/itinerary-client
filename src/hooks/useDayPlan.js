import { useQuery } from '@tanstack/react-query';
import { getDayPlansApi } from '../api/dayplan.api';

export function useDayPlan(itineraryId) {
  return useQuery({
    queryKey: ['dayplans', itineraryId],
    queryFn: () => getDayPlansApi(itineraryId),
    enabled: Boolean(itineraryId),
  });
}
