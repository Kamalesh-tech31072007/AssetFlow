import api from './api';

export const getTransfers = () => api.get('/transfers');
export const createTransfer = (payload: { assetId: string | number; toUserId: string | number; toUserName: string }) => api.post('/transfers', payload);
export const getTransferStatus = (id: string | number) => api.get(`/transfers/${id}/status`);
