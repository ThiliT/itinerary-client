import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { addDayPlanApi, getDayPlansApi } from '../../api/dayplan.api';

function dayOrdinal(n) {
  const words = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
  if (n >= 1 && n <= words.length) return `Day ${words[n - 1]}`;
  return `Day ${n}`;
}

function padDay(n) {
  return String(n).padStart(2, '0');
}

function daySummary(day) {
  const parts = [];
  if (day.areaId?.name) parts.push(day.areaId.name);
  const pCount = (day.places || []).filter((x) => x.placeId).length;
  const aCount = (day.activities || []).filter((x) => x.activityId).length;
  if (pCount) parts.push(`${pCount} place${pCount === 1 ? '' : 's'}`);
  if (aCount) parts.push(`${aCount} activit${aCount === 1 ? 'y' : 'ies'}`);
  const hotelName = day.hotel?.hotelId?.name;
  if (hotelName) parts.push(hotelName);
  return parts.length ? parts.join(' · ') : null;
}

function hasAreaForBackground(day) {
  return Boolean(day.areaId?.imageUrl);
}

export default function DayPlanning() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ['dayplans', id], queryFn: () => getDayPlansApi(id) });
  const dayPlans = data?.dayPlans || [];

  const allPlanned = useMemo(
    () => dayPlans.length > 0 && dayPlans.every((d) => d.isPlanned),
    [dayPlans],
  );

  const addDayMutation = useMutation({
    mutationFn: () => addDayPlanApi(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dayplans', id] });
      toast.success('Day added');
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Could not add day');
    },
  });

  return (
    <div className="mx-auto max-w-3xl  pt-24 pb-16">
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">Build Your Itinerary</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Design your journey step-by-step . . .
      </p>

      <div className="relative mt-10 pl-2">
        {/* vertical dashed timeline */}
        <div
          className="absolute left-[23px] top-8 bottom-24 w-0 border-l-2 border-dashed border-slate-200"
          aria-hidden
        />

        <ul className="relative z-0 space-y-0">
          {dayPlans.map((d) => {
            const configured = Boolean(d.areaId);
            const summary = daySummary(d);
            const areaImage = hasAreaForBackground(d) ? d.areaId.imageUrl : null;
            const bgStyle = areaImage
              ? {
                  backgroundImage: `linear-gradient(105deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.82) 45%, rgba(255,255,255,0.55) 100%), url(${areaImage})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }
              : {};

            return (
              <li key={d._id} className="relative pb-10">
                <Link
                  to={`/itinerary/${id}/days/${d.dayNumber}/area`}
                  className={`relative ml-12 block overflow-hidden rounded-2xl border transition hover:border-emerald-300 hover:shadow-md ${
                    areaImage ? 'border-emerald-200/80' : 'border-slate-200 bg-white'
                  }`}
                  style={bgStyle}
                >
                  <div className={`flex items-stretch gap-0 ${areaImage ? '' : 'bg-white'}`}>
                    <div className="flex w-16 shrink-0 items-center justify-center bg-emerald-800 text-lg font-bold text-white">
                      {padDay(d.dayNumber)}
                    </div>
                    <div className="min-w-0 flex-1 px-4 py-4">
                      <p className="text-lg font-bold text-emerald-800">{dayOrdinal(d.dayNumber)}</p>
                      {!configured && (
                        <p className="mt-0.5 text-xs font-medium uppercase tracking-wide text-emerald-500/90">
                          Initial destination
                        </p>
                      )}
                      {configured && summary && (
                        <p className="mt-1 text-sm text-slate-600 line-clamp-2">{summary}</p>
                      )}
                      {configured && !summary && (
                        <p className="mt-1 text-sm text-slate-500">Continue selecting places and stay</p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2 px-4 text-emerald-800">
                      <span className="text-sm font-medium">Configure</span>
                      <span className="text-emerald-800" aria-hidden>
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Add day — reference layout */}
        <div className="relative ml-12 mt-2">
          <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-emerald-50/40 px-6 py-10 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" className="h-9 w-9" fill="currentColor">
              <path d="M224 64C241.7 64 256 78.3 256 96L256 128L384 128L384 96C384 78.3 398.3 64 416 64C433.7 64 448 78.3 448 96L448 128L480 128C515.3 128 544 156.7 544 192L544 480C544 515.3 515.3 544 480 544L160 544C124.7 544 96 515.3 96 480L96 192C96 156.7 124.7 128 160 128L192 128L192 96C192 78.3 206.3 64 224 64zM320 256C306.7 256 296 266.7 296 280L296 328L248 328C234.7 328 224 338.7 224 352C224 365.3 234.7 376 248 376L296 376L296 424C296 437.3 306.7 448 320 448C333.3 448 344 437.3 344 424L344 376L392 376C405.3 376 416 365.3 416 352C416 338.7 405.3 328 392 328L344 328L344 280C344 266.7 333.3 256 320 256z"/>
            </svg>
          </div>
            <p className="mt-4 text-base font-semibold text-emerald-600">Continue Journey</p>
            <button
              type="button"
              onClick={() => addDayMutation.mutate()}
              disabled={addDayMutation.isPending}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-white px-6 py-2.5 text-sm font-semibold text-emerald-600 shadow-sm transition hover:bg-emerald-50 disabled:opacity-50"
            >
              <span className="text-lg leading-none">+</span>
              Add Day
            </button>
          </div>
        </div>
      </div>

      <div className="mt-10 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 text-sm italic text-slate-600">
        <span className="mr-2 text-emerald-500">✦</span>
        The journey of a thousand miles begins with a single day in your planner.
      </div>

      <div className="mt-10 flex flex-wrap gap-3 border-t border-slate-200 pt-8">
      <button
          type="button"
          onClick={() => window.print()}
          disabled={!allPlanned}
          className={`rounded-xl border px-4 py-2 text-sm font-medium transition
            ${
              allPlanned
                ? 'border-slate-300 text-slate-700 hover:bg-slate-50'
                : 'border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
            }`}
        >
          Print itinerary
        </button>

        <button
          type="button"
          disabled={!allPlanned}
          onClick={() => toast.success('Progress is saved as you edit each day.')}
          className={`rounded-xl border px-4 py-2 text-sm font-medium transition
            ${
              allPlanned
                ? 'border-slate-300 text-slate-700 hover:bg-slate-50'
                : 'border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
            }`}
        >
          Save itinerary
        </button>

        <Link
          to={`/itinerary/${id}/costing`}
          onClick={(e) => {
            if (!allPlanned) e.preventDefault();
          }}
          className={`rounded-xl px-5 py-2 text-sm font-semibold text-white transition
            ${
              allPlanned
                ? 'bg-emerald-800 hover:bg-emerald-700'
                : 'bg-slate-300 cursor-not-allowed pointer-events-none'
            }`}
        >
          Continue to costing
        </Link>
        <Link
          to={`/itinerary/${id}/details`}
          className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Back to Edit
        </Link>
        
      </div>
    </div>
  );
}
