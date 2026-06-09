import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { listActivitiesApi, listPlacesApi } from '../../api/admin.api';
import { getDayPlansApi, updateDayPlanApi } from '../../api/dayplan.api';
import DayEditorLayout from './DayEditorLayout';
import SearchBar from '../../components/ui/SearchBar';

const PLACEHOLDER = 'https://placehold.co/480x280/f1f5f9/0f766e?text=Place';

function idOf(ref) {
  if (!ref) return null;
  if (typeof ref === 'string') return ref;
  return ref._id || ref;
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm animate-pulse">
      <div className="aspect-[16/10] bg-slate-200" />
      <div className="p-3 space-y-2">
        <div className="h-4 w-2/3 rounded bg-slate-200" />
        <div className="h-3 w-full rounded bg-slate-100" />
        <div className="h-3 w-1/3 rounded bg-slate-100" />
      </div>
    </div>
  );
}

export default function DayEditorPlaces() {
  const { id, dayNumber } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const dn = Number(dayNumber);

  const [search, setSearch] = useState('');

  const { data: dayData } = useQuery({
    queryKey: ['dayplans', id],
    queryFn: () => getDayPlansApi(id),
  });
  const day = (dayData?.dayPlans || []).find((d) => d.dayNumber === dn);
  const areaId = day?.areaId?._id || day?.areaId;

  const { data: placesData, isLoading: placesLoading } = useQuery({
    queryKey: ['places', areaId],
    queryFn: () => listPlacesApi(areaId),
    enabled: Boolean(areaId),
  });
  const { data: activitiesData, isLoading: activitiesLoading } = useQuery({
    queryKey: ['activities', areaId],
    queryFn: () => listActivitiesApi(areaId),
    enabled: Boolean(areaId),
  });

  const filteredPlaces = (placesData?.items || []).filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );
  const filteredActivities = (activitiesData?.items || []).filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase())
  );

  const [places, setPlaces] = useState([]);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    if (!day) return;
    setPlaces(
      (day.places || []).map((p) => ({
        placeId: idOf(p.placeId),
        includeTicket: Boolean(p.includeTicket),
      })),
    );
    setActivities(
      (day.activities || []).map((a) => ({
        activityId: idOf(a.activityId),
        includeTicket: Boolean(a.includeTicket),
      })),
    );
  }, [day]);

  const { mutateAsync: save, isPending } = useMutation({
    mutationFn: () => updateDayPlanApi(id, dn, { places, activities }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dayplans', id] });
      toast.success('Saved');
      navigate(`/itinerary/${id}/days/${dn}/stay`);
    },
  });

  const togglePlace = (pid, checked) => {
    setPlaces((prev) => {
      if (checked) return [...prev.filter((x) => x.placeId !== pid), { placeId: pid, includeTicket: false }];
      return prev.filter((x) => x.placeId !== pid);
    });
  };

  const togglePlaceTicket = (pid, includeTicket) => {
    setPlaces((prev) => prev.map((x) => (x.placeId === pid ? { ...x, includeTicket } : x)));
  };

  const toggleActivity = (aid, checked) => {
    setActivities((prev) => {
      if (checked) return [...prev.filter((x) => x.activityId !== aid), { activityId: aid, includeTicket: false }];
      return prev.filter((x) => x.activityId !== aid);
    });
  };

  const toggleActivityTicket = (aid, includeTicket) => {
    setActivities((prev) => prev.map((x) => (x.activityId === aid ? { ...x, includeTicket } : x)));
  };

  const hint = useMemo(() => {
    if (!dayData) return 'Loading…';
    if (!day) return 'Day not found';
    if (!areaId) return 'Select an area first';
    return null;
  }, [dayData, day, areaId]);

  if (hint) {
    return (
      <DayEditorLayout activeStep="places" title={`Day ${dn} — Places & activities`}>
        <p className="text-slate-600">{hint}</p>
        {!areaId && day && (
          <Link to={`/itinerary/${id}/days/${dn}/area`} className="mt-2 inline-block text-teal-600">
            Go to select area
          </Link>
        )}
      </DayEditorLayout>
    );
  }

  return (
    <DayEditorLayout activeStep="places" title={`Day ${dn} — Places & activities`}>
      <p className="text-slate-600">
        Pick places and activities for this day. Prices shown from the database; toggle "include ticket" when
        relevant.
      </p>

      <SearchBar value={search} onChange={setSearch} placeholder="Search places & activities…" />

      <div className="grid gap-8 lg:grid-cols-2">

        {/* ── Places ── */}
        <section>
          <h2 className="mb-3 text-lg font-semibold text-slate-900">Places to visit</h2>
          {placesLoading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : filteredPlaces.length === 0 ? (
            <p className="text-sm text-slate-500">
              {search ? `No places match "${search}".` : 'No places found for this area.'}
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredPlaces.map((p) => {
                const selected = places.some((x) => x.placeId === p._id);
                return (
                  <article
                    key={p._id}
                    className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${
                      selected ? 'border-teal-500 ring-2 ring-teal-200' : 'border-slate-200'
                    }`}
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                      <img
                        src={p.imageUrl || PLACEHOLDER}
                        alt=""
                        className="h-full w-full object-cover"
                        onError={(e) => { e.currentTarget.src = PLACEHOLDER; }}
                      />
                    </div>
                    <div className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-slate-900">{p.name}</h3>
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={(e) => togglePlace(p._id, e.target.checked)}
                          className="mt-1 h-4 w-4 accent-teal-600"
                        />
                      </div>
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2">{p.description}</p>
                      <p className="mt-2 text-xs text-teal-700">
                        Adult ${p.ticketPriceAdult ?? 0} · Child ${p.ticketPriceChild ?? 0}
                      </p>
                      {selected && (
                        <label className="mt-2 flex items-center gap-2 text-xs text-slate-700">
                          <input
                            type="checkbox"
                            checked={places.find((x) => x.placeId === p._id)?.includeTicket || false}
                            onChange={(e) => togglePlaceTicket(p._id, e.target.checked)}
                            className="accent-teal-600"
                          />
                          Include ticket price
                        </label>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* ── Activities ── */}
        <section>
          <h2 className="mb-3 text-lg font-semibold text-slate-900">Activities</h2>
          {activitiesLoading ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : filteredActivities.length === 0 ? (
            <p className="text-sm text-slate-500">
              {search ? `No activities match "${search}".` : 'No activities found for this area.'}
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredActivities.map((a) => {
                const selected = activities.some((x) => x.activityId === a._id);
                return (
                  <article
                    key={a._id}
                    className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${
                      selected ? 'border-teal-500 ring-2 ring-teal-200' : 'border-slate-200'
                    }`}
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-slate-100">
                      <img
                        src={a.imageUrl || PLACEHOLDER}
                        alt=""
                        className="h-full w-full object-cover"
                        onError={(e) => { e.currentTarget.src = PLACEHOLDER; }}
                      />
                    </div>
                    <div className="p-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-slate-900">{a.name}</h3>
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={(e) => toggleActivity(a._id, e.target.checked)}
                          className="mt-1 h-4 w-4 accent-teal-600"
                        />
                      </div>
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2">{a.description}</p>
                      <p className="mt-2 text-xs text-teal-700">
                        Adult ${a.ticketPriceAdult ?? 0} · Child ${a.ticketPriceChild ?? 0}
                      </p>
                      {selected && (
                        <label className="mt-2 flex items-center gap-2 text-xs text-slate-700">
                          <input
                            type="checkbox"
                            checked={activities.find((x) => x.activityId === a._id)?.includeTicket || false}
                            onChange={(e) => toggleActivityTicket(a._id, e.target.checked)}
                            className="accent-teal-600"
                          />
                          Include ticket price
                        </label>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to={`/itinerary/${id}/days/${dn}/area`}
          className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Back to city
        </Link>
        <button
          type="button"
          disabled={isPending}
          onClick={() => save()}
          className="rounded-xl bg-teal-500 px-6 py-2.5 text-sm font-semibold text-white shadow hover:bg-teal-600 disabled:opacity-50"
        >
          Continue to stay →
        </button>
      </div>
    </DayEditorLayout>
  );
}