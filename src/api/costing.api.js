import api from './axios';

export const getCostingApi = (itineraryId) => api.get(`/costing/${itineraryId}`).then((r) => r.data.data);
export const saveCostingApi = (itineraryId, payload) => api.put(`/costing/${itineraryId}`, payload).then((r) => r.data.data);
