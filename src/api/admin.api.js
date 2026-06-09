import api from './axios';

export const listAreasApi = () => api.get('/areas').then((r) => r.data.data || []);
export const createAreaApi = (payload) => api.post('/areas', payload).then((r) => r.data.data);
export const listHotelsApi = (areaId) => api.get('/hotels', { params: { areaId } }).then((r) => r.data.data);
export const listPlacesApi = (areaId) => api.get('/places', { params: { areaId } }).then((r) => r.data.data);
export const listActivitiesApi = (areaId) => api.get('/activities', { params: { areaId } }).then((r) => r.data.data);
export const getCostConfigApi = () => api.get('/cost-config').then((r) => r.data.data);
export const saveCostConfigApi = (payload) => api.put('/cost-config', payload).then((r) => r.data.data);
export const listUsersApi = () => api.get('/users').then((r) => r.data.data);
export const inviteUserApi = (payload) => api.post('/users/invite', payload).then((r) => r.data.data);
export const changeRoleApi = (id, role) => api.patch(`/users/${id}/role`, { role }).then((r) => r.data.data);
export const setUserStatusApi = (id, isActive) => api.patch(`/users/${id}/status`, { isActive }).then((r) => r.data.data);
