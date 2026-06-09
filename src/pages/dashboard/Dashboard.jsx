import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { 
  dashboardStatsApi, 
  listItinerariesApi 
} from '../../api/itinerary.api';
import { formatCurrency } from '../../utils/formatCurrency';
import manImage from '../../assets/man.webp';
import peopleImg from '../../assets/people.png';
import dayImg from '../../assets/day.png';
import revenueImg from '../../assets/revenue.webp';
import { useCountUp } from '../../hooks/useCountUp';
import SearchBar from '../../components/ui/SearchBar';  
import { getDayPlansApi } from '../../api/dayplan.api';

export default function Dashboard() {
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    destination: '',
    startDate: '',
    endDate: ''
  });
  
  const [inputVal, setInputVal] = useState('');
  const [tags, setTags] = useState([]);
  
  const STATUS_VALUES = ['draft', 'finalized', 'pending', 'confirmed'];
  const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  const REF_RE = /^[A-Z]{2,4}-?\d{3,}$/i;
  
  
  const { data: stats } = useQuery({
    queryKey: ['stats'],
    queryFn: dashboardStatsApi
  });

  const { data: itinerariesData } = useQuery({
    queryKey: ['itineraries', filters],
    queryFn: () => listItinerariesApi({ page: 1, limit: 30, ...filters }),
  });

  const { data: allDayPlans } = useQuery({
    queryKey: ['dayplans'],
    queryFn: async () => {
      const itineraries = itinerariesData?.items || [];
      const results = await Promise.all(
        itineraries.map(i => getDayPlansApi(i._id))
      );
      return results.flat();
    },
    enabled: !!itinerariesData?.items?.length
  });

  const day1ImageMap = useMemo(() => {
    const map = new Map();
  
    allDayPlans?.forEach((item) => {
      const day1 = item.dayPlans?.[0];
  
      if (day1) {
        map.set(
          day1.itineraryId,
          day1.areaId?.imageUrl || null
        );
      }
    });
  
    return map;
  }, [allDayPlans]);


  const itinerariesCount = useCountUp(stats?.totalItineraries || 0);
  const customersCount = useCountUp(stats?.totalUniqueCustomers || 0);
  const monthCount = useCountUp(stats?.itinerariesThisMonth || 0);
  const revenueCount = useCountUp(stats?.totalRevenue || 0);
  const revenueDisplay = formatCurrency(revenueCount);

  function detectType(val) {  
    const v = val.trim();
    const lower = v.toLowerCase();
    if (STATUS_VALUES.includes(lower)) return { type: 'status', value: lower };
    if (DATE_RE.test(v)) return { type: 'date', value: v };
    if (lower.startsWith('from:')) return { type: 'startDate', value: v.slice(5).trim() };
    if (lower.startsWith('to:')) return { type: 'endDate', value: v.slice(3).trim() };
    if (lower.startsWith('dest:')) return { type: 'destination', value: v.slice(5).trim() };
    if (REF_RE.test(v)) return { type: 'reference', value: v.toUpperCase() };
    return { type: 'search', value: v };
  }
  
  function addTag(raw) {
    const detected = detectType(raw);
    const newTags = [...tags, { id: Date.now(), raw, ...detected }];
    setTags(newTags);
    setInputVal('');
    rebuildFilters(newTags);
  }
  
  function removeTag(id) {
    const newTags = tags.filter(t => t.id !== id);
    setTags(newTags);
    rebuildFilters(newTags);
  }
  
  function rebuildFilters(tagList) {
    const f = { search: '', status: '', destination: '', startDate: '', endDate: '' };
    for (const t of tagList) {
      if (t.type === 'search' || t.type === 'reference')
        f.search = [f.search, t.value].filter(Boolean).join(' ');
      if (t.type === 'status') f.status = t.value;
      if (t.type === 'destination') f.destination = t.value;
      if (t.type === 'date' || t.type === 'startDate') f.startDate = t.value;
      if (t.type === 'endDate') f.endDate = t.value;
    }
    setFilters(f);
  }

  function handleInputChange(e) {
    const val = e.target.value;
    setInputVal(val);
    const liveTags = val.trim()
      ? [...tags, { id: 'live', raw: val.trim(), ...detectType(val.trim()) }]
      : tags;
    rebuildFilters(liveTags);
  }

  const statCards = [
    { label: 'Total Itineraries', value: itinerariesCount, image: manImage },
    { label: 'Total Customers', value: customersCount, image: peopleImg },
    { label: 'Itineraries This Month', value: monthCount, image: dayImg },
    { label: 'Total Revenue', value: revenueDisplay, image: revenueImg }
  ];

  const itineraries = itinerariesData?.items || [];

  return (
    <div className="space-y-10">
      <div
          className="text-white overflow-hidden relative min-h-[400px] flex flex-col justify-end"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1506905925346-21bda4d32df4)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >

        <div className="absolute inset-0 bg-black/50" />

        <div className="relative px-10 py-9">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight">Welcome back</h1>
              <p className="text-white/70 mt-2 text-lg">Plan and manage your travel itineraries . . .</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {statCards.map((card, index) => (
              <div
                key={index}
                className="bg-yellow-100/10 backdrop-blur-sm rounded-2xl pt-1 pb-4 px-4 border border-white/20 transition-all"
              >
                <img src={card.image} alt="" className="w-16 h-16 object-contain mb-1" />
                <div className="flex items-center justify-between mt-2">
                  <p className="text-white/80 text-xl font-medium tracking-wide leading-none">
                    {card.label}
                  </p>
                  <p className="text-3xl font-semibold tracking-tighter leading-none">
                    {card.value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Itineraries Section */}
      <div className="px-8 pt-8 pb-6 border-b border-slate-200">
      <div className="flex items-center justify-between gap-6">
        <div className="shrink-0">
          <h2 className="text-3xl font-semibold text-emerald-800">
            Itineraries
          </h2>
        </div>
        <div className="flex-1 min-w-0">
          <SearchBar
            placeholder="Search itineraries by name, reference, status, date..."
            tags={tags}
            onAddTag={addTag}
            onRemoveTag={removeTag}
            onChange={handleInputChange}
            onClear={() => {
              setTags([]);
              rebuildFilters([]);
            }}
          />
        </div>
          
        <div className="shrink-0">
          <Link
            to="/itinerary/new"
            className="bg-emerald-800 text-white hover:bg-emerald-700 px-8 py-3.5 rounded-2xl font-semibold flex items-center gap-3 transition-all active:scale-95 whitespace-nowrap"
          >
            Start New Itinerary →
          </Link>
        </div>
        </div>

        <div className="px-8 py-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-slate-900">
              All Itineraries
            </h3>
            <p className="text-sm text-slate-500">
              {itineraries.length} itineraries found
            </p>
          </div>
          {itineraries.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {itineraries.map((itinerary) => {
                      const finalImage =
                        day1ImageMap.get(itinerary._id) ||
                        "https://picsum.photos/id/1015/600/400";

                return (
                  <Link
                    key={itinerary._id}
                    to={`/itinerary/${itinerary._id}/details`}
                    className="group bg-white rounded-3xl overflow-hidden border border-slate-200 hover:border-emerald-500 hover:shadow-xl transition-all duration-300"
                  >
                    <div className="h-52 bg-slate-200 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/60 to-transparent z-10" />

                      <img
                        src={finalImage}
                        alt={itinerary.countryOfOrigin || "Destination"}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className={`absolute top-4 right-4 px-4 py-1 rounded-full text-xs font-semibold backdrop-blur-sm
                        ${itinerary.status === 'finalized'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-amber-500 text-white'}`}>
                        {itinerary.status === 'finalized' ? 'FINALIZED' : 'DRAFT'}
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-lg text-slate-900 line-clamp-1">
                            {itinerary.customerName}
                          </p>
                          <p className="text-sm text-slate-500 mt-0.5">{itinerary.refNo}</p>
                        </div>
                        <div className="text-right text-sm text-slate-500 shrink-0">
                          <div>{itinerary.totalDays} days</div>
                          <div>{itinerary.totalNights} nights</div>
                        </div>
                      </div>

                      {itinerary.countryOfOrigin && (
                        <p className="text-emerald-700 font-medium text-sm mb-4">
                          {itinerary.countryOfOrigin}
                        </p>
                      )}

                      <div className="pt-4 border-t border-slate-100 text-xs text-slate-400">
                        Created: {new Date(itinerary.createdAt).toLocaleDateString('en-GB')}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl">
              <p className="text-xl text-slate-400">No itineraries found</p>
              <p className="text-slate-500 mt-2">Create a new itinerary to get started</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}