import api from './api';

export const getProfile = () => api.get('/profile');
export const updateProfile = (payload: { fullName?: string; phone?: string; departmentId?: number | null; profilePhoto?: string | null }) => api.put('/profile', payload);
export const changePassword = (payload: { newPassword: string }) => api.put('/profile/password', payload);
