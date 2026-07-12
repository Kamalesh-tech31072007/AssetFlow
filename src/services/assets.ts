import api from './api';

export const getMyAssets = () => api.get('/assets');
export const getAssetById = (id: string | number) => api.get(`/assets/${id}`);
export const createTransferRequest = (payload: { assetId: string | number; toUserId: string | number; toUserName: string }) => api.post('/assets/transfer', payload);
export const createReturnRequest = (payload: { assetId: string | number; reason?: string; conditionNotes?: string; photoUrl?: string }) => api.post('/assets/return', payload);
