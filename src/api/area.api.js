import api from './axios';

export const listAreasApi = () => api.get('/areas').then((r) => r.data.data);
export const createAreaApi = (payload) => api.post('/areas', payload).then((r) => r.data.data);
export const updateAreaApi = (id, payload) => api.patch(`/areas/${id}`, payload).then((r) => r.data.data);
export const deleteAreaApi = (id) => api.delete(`/areas/${id}`).then((r) => r.data.data);
