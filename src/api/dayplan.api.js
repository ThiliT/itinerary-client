import api from './axios';

export const getDayPlansApi = (itineraryId) => api.get(`/dayplans/${itineraryId}`).then((r) => r.data.data);
export const updateDayPlanApi = (itineraryId, dayNumber, payload) =>
  api.patch(`/dayplans/${itineraryId}/${dayNumber}`, payload).then((r) => r.data.data);
export const addDayPlanApi = (itineraryId) => api.post(`/dayplans/${itineraryId}/days`).then((r) => r.data.data);
