import api from './api';

export const getReturns = () => api.get('/returns');
export const createReturn = (payload: { assetId: string | number; reason?: string; conditionNotes?: string; photoUrl?: string }) => api.post('/returns', payload);
export const getReturnStatus = (id: string | number) => api.get(`/returns/${id}/status`);
