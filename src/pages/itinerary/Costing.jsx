import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { saveCostingApi } from '../../api/costing.api';
import { getDayPlansApi } from '../../api/dayplan.api';
import { getItineraryApi } from '../../api/itinerary.api';
import { getCostConfigApi } from '../../api/admin.api';
import { DEFAULT_OTHER_EXPENSES } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatCurrency';

export default function Costing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: itineraryData } = useQuery({ queryKey: ['itinerary', id], queryFn: () => getItineraryApi(id) });
  const { data: dayPlanData } = useQuery({ queryKey: ['dayplans', id], queryFn: () => getDayPlansApi(id) });
  const { data: costConfigData } = useQuery({ queryKey: ['costConfig'], queryFn: getCostConfigApi });
  const itinerary = itineraryData?.itinerary;
  const dayPlans = dayPlanData?.dayPlans || [];
  const config = costConfigData?.config || {};

  const [markupPercent, setMarkupPercent] = useState(20);
  const [paymentGatewayPercent, setPaymentGatewayPercent] = useState(4);
  const [tdlPercent, setTdlPercent] = useState(1);
  const [transportKm, setTransportKm] = useState(0);
  const [transportCostPerKm, setTransportCostPerKm] = useState(0);
  const [otherExpenses, setOtherExpenses] = useState(DEFAULT_OTHER_EXPENSES);

  const hotelCosts = useMemo(
    () =>
      dayPlans
        .filter((d) => d.hotel?.hotelId)
        .map((d) => ({
          hotel: d.hotel.hotelId?.name || 'Hotel',
          location: d.hotel.hotelId?.location || '',
          days: 1,
          roomType: d.hotel.roomType || '',
          basis: d.hotel.basis || '',
          cost: Number(d.hotel.pricePerNight || 0),
        })),
    [dayPlans],
  );

  const ticketCosts = useMemo(
    () =>
      dayPlans.flatMap((d) =>
        (d.places || [])
          .filter((p) => p.includeTicket)
          .map((p) => {
            const adultTotal = (p.placeId?.ticketPriceAdult || 0) * (itinerary?.adults || 0);
            const childTotal = (p.placeId?.ticketPriceChild || 0) * (itinerary?.children || 0);
            return { name: p.placeId?.name || 'Place', adultTotal, childTotal, total: adultTotal + childTotal };
          }),
      ),
    [dayPlans, itinerary],
  );

  const activityCosts = useMemo(
    () =>
      dayPlans.flatMap((d) =>
        (d.activities || [])
          .filter((a) => a.includeTicket)
          .map((a) => {
            const adultTotal = (a.activityId?.ticketPriceAdult || 0) * (itinerary?.adults || 0);
            const childTotal = (a.activityId?.ticketPriceChild || 0) * (itinerary?.children || 0);
            return { name: a.activityId?.name || 'Activity', adultTotal, childTotal, total: adultTotal + childTotal };
          }),
      ),
    [dayPlans, itinerary],
  );

  const guideDailyRate =
    itinerary?.guideType === 'Chauffeur Guide'
      ? Number(config?.guideRates?.chauffeur || 0)
      : itinerary?.guideType === 'National Guide'
        ? Number(config?.guideRates?.national || 0)
        : 0;

  const driverGuideTotal =
    guideDailyRate * Number(itinerary?.totalDays || 0) +
    Number(config?.driverAccomRatePerNight || 0) * Number(itinerary?.totalNights || 0);
  const transportTotal = Number(transportKm || 0) * Number(transportCostPerKm || 0);
  const otherTotal = otherExpenses.reduce((sum, row) => sum + Number(row.amount || 0), 0);
  const totalCost =
    hotelCosts.reduce((sum, row) => sum + row.cost, 0) +
    transportTotal +
    driverGuideTotal +
    ticketCosts.reduce((sum, row) => sum + row.total, 0) +
    activityCosts.reduce((sum, row) => sum + row.total, 0) +
    otherTotal;
  const grossSellingPrice = totalCost * (1 + markupPercent / 100);
  const netBeforeTdl = grossSellingPrice * (1 + paymentGatewayPercent / 100);
  const netSellingPrice = netBeforeTdl * (1 + tdlPercent / 100);

  const save = async () => {
    await saveCostingApi(id, {
      hotelCosts,
      transportKm,
      transportCostPerKm,
      driverGuideExpenses: { guideDailyRate, driverAccomRatePerNight: Number(config?.driverAccomRatePerNight || 0), total: driverGuideTotal },
      ticketCosts,
      activityCosts,
      otherExpenses,
      markupPercent,
      paymentGatewayPercent,
      tdlPercent,
      totalCost,
      grossSellingPrice,
      netBeforeTdl,
      netSellingPrice,
      netRoundUp: Math.ceil(netSellingPrice),
    });
    toast.success('Costing saved');
    navigate(`/itinerary/${id}/summary`);
  };

  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-semibold">Cost Breakdown</h1>
      <div className="mb-4 grid grid-cols-3 gap-3">
        <input className="rounded border p-2" placeholder="Transport KM" value={transportKm} onChange={(e) => setTransportKm(Number(e.target.value || 0))} />
        <input className="rounded border p-2" placeholder="Cost per KM" value={transportCostPerKm} onChange={(e) => setTransportCostPerKm(Number(e.target.value || 0))} />
        <button
          className="rounded border"
          onClick={() =>
            setOtherExpenses((prev) => [...prev, { description: 'Custom Expense', amount: 0 }])
          }
        >
          + Add Expense Row
        </button>
      </div>
      <div className="mb-4 grid grid-cols-3 gap-3">
        <input className="rounded border p-2" value={markupPercent} onChange={(e) => setMarkupPercent(Number(e.target.value))} />
        <input className="rounded border p-2" value={paymentGatewayPercent} onChange={(e) => setPaymentGatewayPercent(Number(e.target.value))} />
        <input className="rounded border p-2" value={tdlPercent} onChange={(e) => setTdlPercent(Number(e.target.value))} />
      </div>
      <div className="space-y-1 rounded bg-slate-50 p-3 text-sm">
        <p>Total Cost of Tour: {formatCurrency(totalCost)}</p>
        <p>Gross Selling Price: {formatCurrency(grossSellingPrice)}</p>
        <p>Net Selling Price before TDL: {formatCurrency(netBeforeTdl)}</p>
        <p className="font-semibold">Net Selling Price: {formatCurrency(netSellingPrice)} (Round-up: {formatCurrency(Math.ceil(netSellingPrice))})</p>
      </div>
      <div className="mt-4 flex gap-3">
        <a href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/pdf/cost-sheet/${id}`} className="rounded border px-4 py-2">Download Cost Sheet PDF</a>
        <button onClick={save} className="rounded bg-brand-500 px-4 py-2 text-white">View Trip Summary</button>
      </div>
    </section>
  );
}
