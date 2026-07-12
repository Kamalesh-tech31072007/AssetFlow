import api from './api';

export const getMaintenance = () => api.get('/maintenance');
export const createMaintenance = (payload: { assetId: string | number; issue: string; priority?: string; photoUrl?: string }) => api.post('/maintenance', payload);
export const getMaintenanceStatus = (id: string | number) => api.get(`/maintenance/${id}/status`);
