import api from './axios';

export const createItineraryApi = (payload) => api.post('/itineraries', payload).then((r) => r.data.data);
export const updateItineraryApi = (id, payload) => api.patch(`/itineraries/${id}`, payload).then((r) => r.data.data);
export const getItineraryApi = (id) => api.get(`/itineraries/${id}`).then((r) => r.data.data);
export const listItinerariesApi = (params) => api.get('/itineraries', { params }).then((r) => r.data.data);
export const dashboardStatsApi = () => api.get('/itineraries/dashboard-stats').then((r) => r.data.data);
export const listDraftItinerariesApi = () => api.get('/itineraries/drafts').then((r) => r.data.data);
export const deleteItineraryApi = (id) => api.delete(`/itineraries/${id}`).then((r) => r.data.data);
