import api from './api';

export const login = (email: string, password: string) => api.post('/auth/login', { email, password });
export const register = (payload: { fullName: string; email: string; password: string; phone?: string }) => api.post('/auth/register', payload);
export const forgotPassword = (email: string) => api.post('/auth/forgot-password', { email });
export const resetPassword = (token: string, newPassword: string) => api.post('/auth/reset-password', { token, newPassword });
