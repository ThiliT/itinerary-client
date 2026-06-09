import api from './axios';

export const listHotelsApi = (areaId) => api.get('/hotels', { params: { areaId } }).then((r) => r.data.data);
export const createHotelApi = (payload) => api.post('/hotels', payload).then((r) => r.data.data);
export const updateHotelApi = (id, payload) => api.patch(`/hotels/${id}`, payload).then((r) => r.data.data);
export const deleteHotelApi = (id) => api.delete(`/hotels/${id}`).then((r) => r.data.data);
