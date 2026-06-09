import { useQuery } from '@tanstack/react-query';
import { getItineraryApi } from '../api/itinerary.api';

export function useItinerary(itineraryId) {
  return useQuery({
    queryKey: ['itinerary', itineraryId],
    queryFn: () => getItineraryApi(itineraryId),
    enabled: Boolean(itineraryId),
  });
}
