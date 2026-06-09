import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { getItineraryApi } from '../../api/itinerary.api';
import { getDayPlansApi } from '../../api/dayplan.api';

export default function TripSummary() {
  const { id } = useParams();
  const { data } = useQuery({ queryKey: ['itinerary', id], queryFn: () => getItineraryApi(id) });
  const { data: dayPlanData } = useQuery({ queryKey: ['dayplans', id], queryFn: () => getDayPlansApi(id) });
  const itinerary = data?.itinerary;
  const dayPlans = dayPlanData?.dayPlans || [];
  if (!itinerary) return <p>Loading...</p>;

  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <h1 className="mb-3 text-2xl font-semibold">Trip Summary</h1>
      <p>Ref: {itinerary.refNo}</p>
      <p>Customer: {itinerary.customerName}</p>
      <p>Adults: {itinerary.adults} | Children: {itinerary.children}</p>
      <p>Guide: {itinerary.guideType} | Vehicle: {itinerary.vehicleType}</p>
      <p>Days: {itinerary.totalDays} | Nights: {itinerary.totalNights}</p>
      <div className="mt-4 space-y-3">
        {dayPlans.map((day) => (
          <div key={day._id} className="rounded-xl border p-3">
            <p className="font-semibold">Day {day.dayNumber} - {day.areaId?.name || 'No area'}</p>
            <p className="text-sm">Stay: {day.hotel?.hotelId?.name || 'Not selected'} | {day.hotel?.roomType || '-'} | {day.hotel?.basis || '-'} | {day.hotel?.hotelId?.location || '-'}</p>
            <p className="text-sm">Places: {(day.places || []).map((p) => `${p.placeId?.name || ''} (${p.includeTicket ? 'Ticket Included' : 'No Ticket'})`).join(', ') || '-'}</p>
            <p className="text-sm">Activities: {(day.activities || []).map((a) => `${a.activityId?.name || ''} (${a.includeTicket ? 'Ticket Included' : 'No Ticket'})`).join(', ') || '-'}</p>
          </div>
        ))}
      </div>
      <a href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/pdf/trip-summary/${id}`} className="mt-4 inline-block rounded border px-4 py-2">
        Download Trip Summary PDF
      </a>
    </section>
  );
}
