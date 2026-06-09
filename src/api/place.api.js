import api from './axios';

export const listPlacesApi = (areaId) => api.get('/places', { params: { areaId } }).then((r) => r.data.data);
export const createPlaceApi = (payload) => api.post('/places', payload).then((r) => r.data.data);
export const updatePlaceApi = (id, payload) => api.patch(`/places/${id}`, payload).then((r) => r.data.data);
export const deletePlaceApi = (id) => api.delete(`/places/${id}`).then((r) => r.data.data);
