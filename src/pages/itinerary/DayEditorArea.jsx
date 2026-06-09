import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { listAreasApi } from '../../api/admin.api';
import { getDayPlansApi, updateDayPlanApi } from '../../api/dayplan.api';
import DayEditorLayout from './DayEditorLayout';
import SearchBar from '../../components/ui/SearchBar';
import { useState } from 'react';

const PLACEHOLDER = 'https://placehold.co/640x360/e2f5f3/0d9488?text=Area';

export default function DayEditorArea() {
  const { id, dayNumber } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const dn = Number(dayNumber);

  const [search, setSearch] = useState('');

  const { data: dayData } = useQuery({
    queryKey: ['dayplans', id],
    queryFn: () => getDayPlansApi(id),
  });
  const { data: areasData } = useQuery({ queryKey: ['areas'], queryFn: listAreasApi });

  const filteredAreas = (areasData?.items || []).filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase())
  );

  const day = (dayData?.dayPlans || []).find((d) => d.dayNumber === dn);

  const { mutateAsync: selectArea, isPending } = useMutation({
    mutationFn: (areaId) => updateDayPlanApi(id, dn, { areaId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dayplans', id] });
      toast.success('Area saved');
      navigate(`/itinerary/${id}/days/${dn}/places`);
    },
  });

  if (!dayData) {
    return (
      <DayEditorLayout activeStep="area" title={`Day ${dn} — Select area`}>
        <p className="text-slate-500">Loading…</p>
      </DayEditorLayout>
    );
  }

  if (!day) {
    return (
      <DayEditorLayout activeStep="area" title={`Day ${dn} — Select area`}>
        <p className="text-slate-600">Day not found.</p>
        <Link to={`/itinerary/${id}/days`} className="text-teal-600">
          Return to days
        </Link>
      </DayEditorLayout>
    );
  }

  return (
    <DayEditorLayout activeStep="area" title={`Day ${dn} — Select area`}>
      <p className="text-slate-600">
        Choose a base location of your journey for the day.
      </p>
      <SearchBar value={search} onChange={setSearch} placeholder="Search areas…" />
      <div className="grid gap-6 sm:grid-cols-2">
        {filteredAreas.map((a) => (
          <article
            key={a._id}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
              <img
                src={a.imageUrl || PLACEHOLDER}
                alt=""
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = PLACEHOLDER;
                }}
              />
            </div>
            <div className="p-4">
              <h2 className="text-lg font-semibold text-slate-900">{a.name}</h2>
              {a.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{a.description}</p>}
              <button
                type="button"
                disabled={isPending}
                onClick={() => selectArea(a._id)}
                className="mt-4 w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
              >
                Select area →
              </button>
            </div>
          </article>
        ))}
      </div>
      {!filteredAreas.length && <p className="text-slate-500">No areas match "{search}".</p>}
    </DayEditorLayout>
  );
}
