import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  createAreaApi,
  getCostConfigApi,
  listActivitiesApi,
  listAreasApi,
  listHotelsApi,
  listPlacesApi,
  saveCostConfigApi,
} from '../../api/admin.api';

export default function AdminPanel() {
  const queryClient = useQueryClient();
  const [newArea, setNewArea] = useState({ name: '', description: '' });
  const [costConfig, setCostConfig] = useState({
    markupPercent: 20,
    paymentGatewayPercent: 4,
    tdlPercent: 1,
    chauffeurRate: 0,
    nationalRate: 0,
    driverAccomRatePerNight: 0,
  });
  const { data: areas } = useQuery({ queryKey: ['areas'], queryFn: listAreasApi });
  const { data: hotels } = useQuery({ queryKey: ['hotels'], queryFn: () => listHotelsApi() });
  const { data: places } = useQuery({ queryKey: ['places'], queryFn: () => listPlacesApi() });
  const { data: activities } = useQuery({ queryKey: ['activities'], queryFn: () => listActivitiesApi() });
  const { data: costConfigResponse } = useQuery({
    queryKey: ['costConfig'],
    queryFn: getCostConfigApi,
  });
  useEffect(() => {
    const res = costConfigResponse;
    if (res?.config) {
      setCostConfig({
        markupPercent: res.config.markupPercent ?? 20,
        paymentGatewayPercent: res.config.paymentGatewayPercent ?? 4,
        tdlPercent: res.config.tdlPercent ?? 1,
        chauffeurRate: res.config.guideRates?.chauffeur ?? 0,
        nationalRate: res.config.guideRates?.national ?? 0,
        driverAccomRatePerNight: res.config.driverAccomRatePerNight ?? 0,
      });
    }
  }, [costConfigResponse]);

  return (
    <div className="space-y-4 pt-20">
      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-xl bg-white p-4 shadow-sm"><h2 className="font-semibold">Areas</h2><p>{areas?.items?.length || 0}</p></div>
        <div className="rounded-xl bg-white p-4 shadow-sm"><h2 className="font-semibold">Hotels</h2><p>{hotels?.items?.length || 0}</p></div>
        <div className="rounded-xl bg-white p-4 shadow-sm"><h2 className="font-semibold">Places</h2><p>{places?.items?.length || 0}</p></div>
        <div className="rounded-xl bg-white p-4 shadow-sm"><h2 className="font-semibold">Activities</h2><p>{activities?.items?.length || 0}</p></div>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Areas Management</h2>
        <form
          className="mb-3 grid grid-cols-[220px_1fr_120px] gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            await createAreaApi(newArea);
            setNewArea({ name: '', description: '' });
            queryClient.invalidateQueries({ queryKey: ['areas'] });
            toast.success('Area created');
          }}
        >
          <input className="rounded border p-2" placeholder="Area name" value={newArea.name} onChange={(e) => setNewArea({ ...newArea, name: e.target.value })} />
          <input className="rounded border p-2" placeholder="Description" value={newArea.description} onChange={(e) => setNewArea({ ...newArea, description: e.target.value })} />
          <button className="rounded bg-brand-500 px-4 py-2 text-white">Add</button>
        </form>
        <div className="space-y-2">
          {(areas?.items || []).map((a) => (
            <div key={a._id} className="rounded border p-2">{a.name} - {a.description}</div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Cost Configuration</h2>
        <div className="grid grid-cols-3 gap-2">
          {Object.keys(costConfig).map((key) => (
            <input
              key={key}
              className="rounded border p-2"
              value={costConfig[key]}
              onChange={(e) => setCostConfig({ ...costConfig, [key]: Number(e.target.value || 0) })}
            />
          ))}
        </div>
        <button
          className="mt-3 rounded bg-brand-500 px-4 py-2 text-white"
          onClick={async () => {
            await saveCostConfigApi({
              markupPercent: costConfig.markupPercent,
              paymentGatewayPercent: costConfig.paymentGatewayPercent,
              tdlPercent: costConfig.tdlPercent,
              guideRates: { chauffeur: costConfig.chauffeurRate, national: costConfig.nationalRate },
              driverAccomRatePerNight: costConfig.driverAccomRatePerNight,
              vehicleCostPerKm: [],
            });
            toast.success('Cost config saved');
          }}
        >
          Save Cost Config
        </button>
      </div>
    </div>
  );
}
