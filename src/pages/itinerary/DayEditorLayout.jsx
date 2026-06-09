import { Link, useParams } from 'react-router-dom';

const steps = [
  { key: 'area', label: 'Select area' },
  { key: 'places', label: 'Places & activities' },
  { key: 'stay', label: 'Select stay' },
];

export default function DayEditorLayout({ activeStep, title, children }) {
  const { id, dayNumber } = useParams();
  const base = `/itinerary/${id}/days/${dayNumber}`;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10 pt-20">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to={`/itinerary/${id}/days`}
          className="text-sm font-medium text-teal-600 hover:text-teal-700"
        >
          ← Back to day planning
        </Link>
        <div className="flex flex-wrap gap-2 rounded-full bg-slate-100 p-1">
          {steps.map((s) => {
            const href = `${base}/${s.key}`;
            const active = activeStep === s.key;
            return (
              <Link
                key={s.key}
                to={href}
                className={`rounded-full px-4 py-2 text-sm font-medium ${
                  active ? 'bg-teal-500 text-white shadow' : 'text-slate-600 hover:bg-white'
                }`}
              >
                {s.label}
              </Link>
            );
          })}
        </div>
      </div>
      {title && <h1 className="text-2xl font-bold text-slate-900">{title}</h1>}
      {children}
    </div>
  );
}
