import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { listHotelsApi } from '../../api/admin.api';
import { getDayPlansApi, updateDayPlanApi } from '../../api/dayplan.api';
import DayEditorLayout from './DayEditorLayout';

const PLACEHOLDER = 'https://placehold.co/640x400/f1f5f9/0f766e?text=Hotel';

function idOf(ref) {
  if (!ref) return null;
  if (typeof ref === 'string') return ref;
  return ref._id || ref;
}

export default function DayEditorStay() {
  const { id, dayNumber } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const dn = Number(dayNumber);

  const { data: dayData } = useQuery({
    queryKey: ['dayplans', id],
    queryFn: () => getDayPlansApi(id),
  });
  const day = (dayData?.dayPlans || []).find((d) => d.dayNumber === dn);
  const areaId = day?.areaId?._id || day?.areaId;

  const { data: hotelsData } = useQuery({
    queryKey: ['hotels', areaId],
    queryFn: () => listHotelsApi(areaId),
    enabled: Boolean(areaId),
  });

  const [hotel, setHotel] = useState({ hotelId: null, roomType: '', basis: '', pricePerNight: 0 });
  const [expandedHotelId, setExpandedHotelId] = useState(null);

  useEffect(() => {
    if (!day?.hotel) return;
    const hid = idOf(day.hotel.hotelId);
    setHotel({
      hotelId: hid,
      roomType: day.hotel.roomType || '',
      basis: day.hotel.basis || '',
      pricePerNight: day.hotel.pricePerNight ?? 0,
    });
    if (hid) setExpandedHotelId(hid);
  }, [day]);

  const hotels = hotelsData?.items || [];

  const { mutateAsync: save, isPending } = useMutation({
    mutationFn: () => {
      if (!hotel.hotelId || !hotel.roomType) {
        return Promise.reject(new Error('Select a hotel and room package'));
      }
      return updateDayPlanApi(id, dn, { hotel });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dayplans', id] });
      toast.success('Stay saved');
      navigate(`/itinerary/${id}/days`);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || err?.message || 'Save failed');
    },
  });

  if (!dayData) {
    return (
      <DayEditorLayout activeStep="stay" title={`Day ${dn} — Select stay`}>
        <p className="text-slate-500">Loading…</p>
      </DayEditorLayout>
    );
  }

  if (!day) {
    return (
      <DayEditorLayout activeStep="stay" title={`Day ${dn} — Select stay`}>
        <p className="text-slate-600">Day not found.</p>
        <Link to={`/itinerary/${id}/days`} className="text-teal-600">
          Return to days
        </Link>
      </DayEditorLayout>
    );
  }

  if (!areaId) {
    return (
      <DayEditorLayout activeStep="stay" title={`Day ${dn} — Select stay`}>
        <p className="text-slate-600">Select an area first.</p>
        <Link to={`/itinerary/${id}/days/${dn}/area`} className="text-teal-600">
          Select area
        </Link>
      </DayEditorLayout>
    );
  }

  return (
    <DayEditorLayout activeStep="stay" title={`Day ${dn} — Select stay`}>
      <p className="text-slate-600">Choose accommodation. Expand a hotel to pick room type, basis, and nightly rate.</p>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {hotels.map((h) => {
          const isOpen = expandedHotelId === h._id || hotel.hotelId === h._id;
          return (
            <article
              key={h._id}
              className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${
                hotel.hotelId === h._id ? 'border-teal-500 ring-2 ring-teal-200' : 'border-slate-200'
              }`}
            >
              <button
                type="button"
                className="w-full text-left"
                onClick={() => setExpandedHotelId(isOpen ? null : h._id)}
              >
                <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                  <img
                    src={h.imageUrl || PLACEHOLDER}
                    alt=""
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = PLACEHOLDER;
                    }}
                  />
                </div>
                <div className="p-3">
                  <h3 className="font-semibold text-slate-900">{h.name}</h3>
                  <p className="text-xs text-slate-500">{h.location}</p>
                </div>
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 px-3 pb-3">
                  {(h.packages || []).length === 0 && (
                    <p className="py-2 text-xs text-amber-700">No packages configured for this hotel.</p>
                  )}
                  {(h.packages || []).map((pkg, idx) => {
                    const selected =
                      hotel.hotelId === h._id &&
                      hotel.roomType === pkg.roomType &&
                      hotel.basis === pkg.basis;
                    return (
                      <label
                        key={`${h._id}-${idx}`}
                        className={`mt-2 flex cursor-pointer items-center gap-2 rounded-lg border p-2 text-sm ${
                          selected ? 'border-teal-500 bg-teal-50' : 'border-slate-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name="pkg"
                          checked={selected}
                          onChange={() =>
                            setHotel({
                              hotelId: h._id,
                              roomType: pkg.roomType,
                              basis: pkg.basis,
                              pricePerNight: pkg.pricePerNight,
                            })
                          }
                          className="accent-teal-600"
                        />
                        <span>
                          {pkg.roomType} · {pkg.basis} · ${pkg.pricePerNight}/night
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to={`/itinerary/${id}/days/${dn}/places`}
          className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          ← Back to places
        </Link>
        <button
          type="button"
          disabled={isPending}
          onClick={() => save()}
          className="rounded-xl bg-teal-500 px-6 py-2.5 text-sm font-semibold text-white shadow hover:bg-teal-600 disabled:opacity-50"
        >
          Save & return to days
        </button>
      </div>
    </DayEditorLayout>
  );
}
