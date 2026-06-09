import api from './axios';

export const listActivitiesApi = (areaId) => api.get('/activities', { params: { areaId } }).then((r) => r.data.data);
export const createActivityApi = (payload) => api.post('/activities', payload).then((r) => r.data.data);
export const updateActivityApi = (id, payload) => api.patch(`/activities/${id}`, payload).then((r) => r.data.data);
export const deleteActivityApi = (id) => api.delete(`/activities/${id}`).then((r) => r.data.data);
