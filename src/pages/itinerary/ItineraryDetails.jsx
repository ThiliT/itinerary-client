import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { createItineraryApi, getItineraryApi, updateItineraryApi } from '../../api/itinerary.api';
import { GUIDE_OPTIONS, VEHICLE_OPTIONS } from '../../utils/constants';
import { generateRefNo } from '../../utils/generateRefNo';
import { validateItineraryDetails } from '../../utils/validators';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

function MiniCalendar({ value, onChange }) {
  const today = new Date();
  const selected = value ? new Date(value + 'T00:00:00') : null;

  // const [viewing, setViewing] = useState(() => {
  //   const d = value ? new Date(value + 'T00:00:00') : today;
  //   return { year: d.getFullYear(), month: d.getMonth() };
  // });

  // useEffect(() => {
  //   const d = value ? new Date(value + 'T00:00:00') : new Date();
  //   setViewing({ year: d.getFullYear(), month: d.getMonth() });
  // }, [value]);

  const [viewing, setViewing] = useState(() => {
    const d = value ? new Date(value + 'T00:00:00') : today;
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const firstDay = new Date(viewing.year, viewing.month, 1).getDay();
  const daysInMonth = new Date(viewing.year, viewing.month + 1, 0).getDate();

  const prev = () => setViewing(v => {
    const d = new Date(v.year, v.month - 1, 1);
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const next = () => setViewing(v => {
    const d = new Date(v.year, v.month + 1, 1);
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const isToday = (day) =>
    today.getFullYear() === viewing.year &&
    today.getMonth() === viewing.month &&
    today.getDate() === day;

  const isSelected = (day) =>
    selected &&
    selected.getFullYear() === viewing.year &&
    selected.getMonth() === viewing.month &&
    selected.getDate() === day;

  const handleDay = (day) => {
    const mm = String(viewing.month + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    onChange(`${viewing.year}-${mm}-${dd}`);
  };

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="select-none">
      <div className="flex items-center justify-between mb-4">
        <button type="button" onClick={prev}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500 transition-colors text-lg">
          ‹
        </button>
        <span className="text-sm font-semibold text-slate-700">
          {MONTHS[viewing.month]} {viewing.year}
        </span>
        <button type="button" onClick={next}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500 transition-colors text-lg">
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 mb-1">
        {DAYS.map(d => (
          <div key={d} className="text-center text-xs font-medium text-slate-400 py-1">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((day, i) => (
          <div key={i} className="flex items-center justify-center">
            {day ? (
              <button
                type="button"
                onClick={() => handleDay(day)}
                className={`w-8 h-8 rounded-full text-sm transition-colors
                  ${isSelected(day)
                    ? 'bg-emerald-500 text-white font-semibold'
                    : isToday(day)
                    ? 'border-2 border-emerald-400 text-emerald-600 font-semibold hover:bg-emerald-50'
                    : 'text-slate-600 hover:bg-slate-100'
                  }`}
              >
                {day}
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

// const todayStr = new Date().toISOString().split('T')[0];

const getLocalDateString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const todayStr = getLocalDateString();

const toDisplay = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
};

const toISO = (display) => {
  const match = display.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  return `${match[3]}-${match[2]}-${match[1]}`;
};

export default function ItineraryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const { data } = useQuery({
    queryKey: ['itinerary', id],
    queryFn: () => getItineraryApi(id),
    enabled: isEdit
  });

  const [form, setForm] = useState({
    refNo: generateRefNo(),
    customerName: '',
    adults: 1,
    children: 0,
    guideType: 'Chauffeur Guide',
    vehicleType: 'Car',
    totalDays: 1,
    totalNights: 0,
    countryOfOrigin: '',
    startDate: todayStr,
  });

  const [displayDate, setDisplayDate] = useState(() => toDisplay(todayStr));
  const [errors, setErrors] = useState({});
  const totalPeople = Number(form.adults || 0) + Number(form.children || 0);

  useEffect(() => {
    if (data?.itinerary) {
      setForm(data.itinerary);
  
      setDisplayDate(
        toDisplay(data.itinerary.startDate || todayStr)
      );
    }
  }, [data]);

  useEffect(() => {
    if (!isEdit) {
      setForm((prev) => ({ ...prev, totalNights: Math.max(Number(prev.totalDays) - 1, 0) }));
    }
  }, [form.totalDays, isEdit]);

  const vehicleOptions = useMemo(
    () => VEHICLE_OPTIONS.map((v) => ({ ...v, disabled: v.capacity < totalPeople })),
    [totalPeople],
  );

  const submit = async (e) => {
    e.preventDefault();
    const nextErrors = validateItineraryDetails(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    const payload = { ...form, totalNights: Number(form.totalNights) };
    console.log("payload", payload)
    if (isEdit) {
      await updateItineraryApi(id, payload);
      navigate(`/itinerary/${id}/days`);
    } else {
      const created = await createItineraryApi(payload);
      navigate(`/itinerary/${created.itinerary._id}/days`);
    }
  };

  const handleDateInput = (raw) => {
    setDisplayDate(raw);
    if (raw === '') {
      setForm(f => ({ ...f, startDate: '' }));
    } else {
      const iso = toISO(raw);
      if (iso) setForm(f => ({ ...f, startDate: iso }));
    }
  };

  const handleCalendarChange = (iso) => {
    setForm(f => ({ ...f, startDate: iso }));
    setDisplayDate(toDisplay(iso));
  };

  const bannerDate = form.startDate
  ? new Date(form.startDate + 'T00:00:00')
  : new Date();

  const inputClass = "w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 focus:outline-none focus:border-emerald-400 focus:bg-slate-50/50 transition-colors text-sm placeholder:text-slate-500";
  const labelClass = "block text-xs font-semibold text-emerald-500 uppercase tracking-wider mb-1.5";
  const fieldWrap = "flex flex-col";

  return (
    <div className='space-y-10'>

      {/* Hero */}
      <div>
      <div
        className="text-white overflow-hidden relative min-h-[400px] flex flex-col justify-end"
        style={{
          backgroundImage:
            'url(https://images.unsplash.com/photo-1697219590638-d2db7748802e?auto=format&fit=crop&q=90)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/40 to-black/70 " />
        <div className="relative px-8 pb-28">
          <h1 className="text-4xl font-bold text-white tracking-tight">
            {isEdit ? 'Edit Itinerary' : 'Create a Trip Itinerary'}
          </h1>
          <p className="text-white/70 mt-2 text-base">
            {isEdit
              ? 'Update the details below to modify this itinerary.'
              : 'Enter trip details to generate a customized travel plan and pricing'}
          </p>
        </div>
      </div>

      {/* Floating Card */}
      <div className="px-6 -mt-16">
      <div className="max-w-5xl mx-auto rounded-3xl shadow-2xl overflow-hidden backdrop-blur-xl">
          <form onSubmit={submit}>
            <div className="flex flex-col lg:flex-row">

              {/* Left: form fields */}
              <div className="flex-1 px-8 pt-8 pb-6 grid grid-cols-1 sm:grid-cols-2 gap-5 ">

                <div className={`${fieldWrap} sm:col-span-2`}>
                  <label className={labelClass}>Customer Name</label>
                  <input type="text" required className={inputClass} placeholder="Enter customer full name"
                    value={form.customerName}
                    onChange={e => setForm({ ...form, customerName: e.target.value })} />
                  {errors.customerName && <p className="text-red-500 text-xs mt-1">* {errors.customerName}</p>}
                </div>

                <div className={fieldWrap}>
                  <label className={labelClass}>No. of Adults</label>
                  <input type="number" required className={inputClass} value={form.adults} min={1}
                    onChange={e => setForm({ ...form, adults: Number(e.target.value) })} />
                  {errors.adults && <p className="text-red-500 text-xs mt-1">* {errors.adults}</p>}
                </div>

                <div className={fieldWrap}>
                  <label className={labelClass}>No. of Children</label>
                  <input type="number" className={inputClass} value={form.children} min={0}
                    onChange={e => setForm({ ...form, children: Number(e.target.value) })} />
                  {errors.children && <p className="text-red-500 text-xs mt-1">* {errors.children}</p>}
                </div>

                {/* Start Date */}
                <div className={`${fieldWrap} sm:col-span-2`}>
                  <label className={labelClass}>Start Date</label>
                  <div className="relative">
                    <input
                      type="text"
                      className={inputClass}
                      placeholder="DD/MM/YYYY"
                      value={displayDate}
                      onChange={e => handleDateInput(e.target.value)}
                    />
                  </div>
                  {errors.startDate && <p className="text-red-500 text-xs mt-1">* {errors.startDate}</p>}
                </div>

                <div className={fieldWrap}>
                  <label className={labelClass}>No. of Days</label>
                  <input type="number" className={inputClass} value={form.totalDays} min={1}
                    onChange={e => setForm({ ...form, totalDays: Number(e.target.value) })} />
                  {errors.totalDays && <p className="text-red-500 text-xs mt-1">* {errors.totalDays}</p>}
                </div>

                {/* <div className={fieldWrap}>
                  <label className={labelClass}>No. of Nights</label>
                  <input type="number" className={inputClass} value={form.totalNights} min={0}
                    onChange={e => setForm({ ...form, totalNights: Number(e.target.value) })} />
                </div> */}


                {/* <div className={fieldWrap}>
                  <label className={labelClass}>Country of Origin</label>
                  <input type="text" className={inputClass} placeholder="e.g. United Kingdom"
                    value={form.countryOfOrigin}
                    onChange={e => setForm({ ...form, countryOfOrigin: e.target.value })} />
                </div> */}

                <div className={fieldWrap}>
                  <label className={labelClass}>Itinerary Ref No</label>
                  <input type="text" className={inputClass} value={form.refNo}
                    onChange={e => setForm({ ...form, refNo: e.target.value })} />
                </div>

                <div className={fieldWrap}>
                  <label className={labelClass}>Type of Guide</label>
                  <select className={inputClass} value={form.guideType}
                    onChange={e => setForm({ ...form, guideType: e.target.value })}>
                    {GUIDE_OPTIONS.map(g => (
                      <option key={g.label} value={g.label}>{g.label}</option>
                    ))}
                  </select>
                  {errors.guideType && <p className="text-red-500 text-xs mt-1">* {errors.guideType}</p>}
                </div>

                <div className={fieldWrap}>
                  <label className={labelClass}>Type of Vehicle</label>
                  <select className={inputClass} value={form.vehicleType}
                    onChange={e => setForm({ ...form, vehicleType: e.target.value })}>
                    {vehicleOptions.map(v => (
                      <option key={v.label} value={v.label} disabled={v.disabled}>
                        {v.label} ({v.capacity})
                      </option>
                    ))}
                  </select>
                  {errors.vehicleType && <p className="text-red-500 text-xs mt-1">* {errors.vehicleType}</p>}
                </div>

              </div>

              {/* Right: Calendar panel */}
              <div className="lg:w-72 bg-transparent px-6 py-8 flex flex-col">
                <p className="text-xs font-semibold text-emerald-500 uppercase tracking-wider mb-4">Start Date</p>

                {/* Banner */}
                <div className="bg-emerald-500 text-white rounded-2xl px-4 py-3 mb-5 text-center">
                  <p className="text-2xl font-bold leading-none">{bannerDate.getDate()}</p>
                  <p className="text-sm text-emerald-100 mt-1">
                    {bannerDate.toLocaleDateString('en-GB', {
                      weekday: 'long',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </p>
                </div>

                <MiniCalendar
                  value={form.startDate}
                  onChange={handleCalendarChange}
                />
              </div>

            </div>

            {/* Footer */}
            <div className="px-8 py-5  bg-transparent flex justify-end">
              <button type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-semibold px-10 py-3 rounded-2xl transition-all text-sm">
                {isEdit ? 'Save Changes' : 'Next →'}
              </button>
            </div>
          </form>
        </div>
      </div>
      </div>
    </div>
  );
}