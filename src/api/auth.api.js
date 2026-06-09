import api from './axios';

export const loginApi = (payload) => api.post('/auth/login', payload).then((r) => r.data.data);
export const googleLoginApi = (payload) => api.post('/auth/google-login', payload).then((r) => r.data.data);
export const registerCompanyApi = (payload) => api.post('/auth/register-company', payload).then((r) => r.data.data);
export const getInviteInfoApi = (token) => api.get(`/auth/accept-invite/${token}`).then((r) => r.data.data);
export const acceptInviteApi = (token, payload) =>
  api.post(`/auth/accept-invite/${token}`, payload).then((r) => r.data.data);
export const refreshAuthApi = () => api.post('/auth/refresh').then((r) => r.data.data);
export const logoutApi = () => api.post('/auth/logout').then((r) => r.data.data);
export const forgotPasswordRequestApi = (payload) =>
  api.post('/auth/forgot-password/request', payload).then((r) => r.data.data);
export const forgotPasswordVerifyApi = (payload) =>
  api.post('/auth/forgot-password/verify', payload).then((r) => r.data.data);
export const forgotPasswordResetApi = (payload) =>
  api.post('/auth/forgot-password/reset', payload).then((r) => r.data.data);
