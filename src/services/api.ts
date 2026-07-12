/**
 * AssetFlow — API Service Layer
 * All HTTP calls to the Express backend go through here.
 * JWT token is automatically injected from localStorage.
 */

const BASE_URL = 'http://localhost:5000/api';

const TOKEN_KEY = 'af_jwt_token';

// ─── Token Helpers ────────────────────────────────────────────────

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = (): void => localStorage.removeItem(TOKEN_KEY);

// ─── Core fetch wrapper ───────────────────────────────────────────

interface ApiError {
  error?: string;
  errors?: Array<{ msg: string }>;
  message?: string;
}

async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errData = data as ApiError;
    // Format validation errors nicely
    if (errData.errors && Array.isArray(errData.errors)) {
      throw new Error(errData.errors.map((e) => e.msg).join(' '));
    }
    throw new Error(errData.error || errData.message || `Request failed (${response.status})`);
  }

  return data as T;
}

// ─── Auth ─────────────────────────────────────────────────────────

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    status: string;
    departmentId?: string;
  };
}

export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) =>
    apiFetch<{ message: string; email: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  verifyOtp: (email: string, otp: string) =>
    apiFetch<{ message: string; email: string }>('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    }),

  me: () =>
    apiFetch<{
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      role: string;
      status: string;
      departmentId?: string;
      departmentName?: string;
    }>('/auth/me'),
};

// ─── Users ────────────────────────────────────────────────────────

export const usersApi = {
  list: () => apiFetch<unknown[]>('/users'),
  get: (id: string) => apiFetch<unknown>(`/users/${id}`),
  updateRole: (id: string, role: string) =>
    apiFetch<{ message: string; user: unknown }>(`/users/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),
  updateStatus: (id: string, status: string) =>
    apiFetch<unknown>(`/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  updateDepartment: (id: string, departmentId: string | null) =>
    apiFetch<{ message: string; user: unknown }>(`/users/${id}/department`, {
      method: 'PATCH',
      body: JSON.stringify({ departmentId }),
    }),
};

// ─── Assets ───────────────────────────────────────────────────────

export const assetsApi = {
  list: () => apiFetch<unknown[]>('/assets'),
  get: (id: string) => apiFetch<unknown>(`/assets/${id}`),
  create: (data: unknown) =>
    apiFetch<unknown>('/assets', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: unknown) =>
    apiFetch<unknown>(`/assets/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) =>
    apiFetch<{ message: string }>(`/assets/${id}`, { method: 'DELETE' }),
};

// ─── Allocations ──────────────────────────────────────────────────

export const allocationsApi = {
  list: () => apiFetch<unknown[]>('/allocations'),
  allocate: (data: { assetId: string; userId: string; dueDate?: string; notes?: string }) =>
    apiFetch<unknown>('/allocations', { method: 'POST', body: JSON.stringify(data) }),
  returnAsset: (allocationId: string) =>
    apiFetch<unknown>(`/allocations/return/${allocationId}`, { method: 'POST' }),
  transfers: () => apiFetch<unknown[]>('/allocations/transfers'),
  requestTransfer: (data: { assetId: string; toUserId: string; reason?: string }) =>
    apiFetch<unknown>('/allocations/transfers', { method: 'POST', body: JSON.stringify(data) }),
  updateTransfer: (id: string, status: string) =>
    apiFetch<unknown>(`/allocations/transfers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  dhApproveTransfer: (id: string) =>
    apiFetch<unknown>(`/allocations/transfers/${id}/dh-approve`, { method: 'PATCH' }),
  amApproveTransfer: (id: string) =>
    apiFetch<unknown>(`/allocations/transfers/${id}/am-approve`, { method: 'PATCH' }),
  rejectTransfer: (id: string) =>
    apiFetch<unknown>(`/allocations/transfers/${id}/reject`, { method: 'PATCH' }),
};

// ─── Bookings ─────────────────────────────────────────────────────

export const bookingsApi = {
  list: () => apiFetch<unknown[]>('/bookings'),
  create: (data: unknown) =>
    apiFetch<unknown>('/bookings', { method: 'POST', body: JSON.stringify(data) }),
  updateStatus: (id: string, status: string) =>
    apiFetch<unknown>(`/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  delete: (id: string) =>
    apiFetch<{ message: string }>(`/bookings/${id}`, { method: 'DELETE' }),
};

// ─── Maintenance ──────────────────────────────────────────────────

export const maintenanceApi = {
  list: () => apiFetch<unknown[]>('/maintenance'),
  create: (data: { assetId: string; issue: string; priority: string }) =>
    apiFetch<unknown>('/maintenance', { method: 'POST', body: JSON.stringify(data) }),
  updateStatus: (id: string, status: string, resolutionNotes?: string) =>
    apiFetch<unknown>(`/maintenance/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, resolutionNotes }),
    }),
};

// ─── Audit ────────────────────────────────────────────────────────

export const auditApi = {
  list: () => apiFetch<unknown[]>('/audit'),
  create: (data: unknown) =>
    apiFetch<unknown>('/audit', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: unknown) =>
    apiFetch<unknown>(`/audit/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  getRecords: (cycleId: string) => apiFetch<unknown[]>(`/audit/${cycleId}/records`),
  submitRecord: (cycleId: string, data: unknown) =>
    apiFetch<unknown>(`/audit/${cycleId}/records`, { method: 'POST', body: JSON.stringify(data) }),
};

// ─── Notifications ────────────────────────────────────────────────

export const notificationsApi = {
  list: () => apiFetch<unknown[]>('/notifications'),
  markRead: (id: string) =>
    apiFetch<{ message: string }>(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead: () =>
    apiFetch<{ message: string }>('/notifications/read-all', { method: 'PATCH' }),
};

// ─── Activity Logs ────────────────────────────────────────────────

export const activityApi = {
  list: (limit = 100, offset = 0) =>
    apiFetch<unknown[]>(`/activity-logs?limit=${limit}&offset=${offset}`),
};

// ─── Health ───────────────────────────────────────────────────────

export const healthApi = {
  check: () => apiFetch<{ status: string; database: string }>('/health'),
};

// ─── Departments ──────────────────────────────────────────────────

export interface DepartmentDb {
  id: string;
  name: string;
  description?: string;
  head_user_id?: string;
  head_name?: string;
  created_at: string;
  updated_at: string;
}

export const departmentsApi = {
  list: () => apiFetch<DepartmentDb[]>('/departments'),
  create: (data: { name: string; description?: string; headUserId?: string }) =>
    apiFetch<DepartmentDb>('/departments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: { name?: string; description?: string; headUserId?: string }) =>
    apiFetch<DepartmentDb>(`/departments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    apiFetch<{ message: string }>(`/departments/${id}`, {
      method: 'DELETE',
    }),
};

// ─── Categories ───────────────────────────────────────────────────

export interface CategoryDb {
  id: string;
  name: string;
  description?: string;
  asset_count?: number;
  created_at: string;
  updated_at: string;
}

export const categoriesApi = {
  list: () => apiFetch<CategoryDb[]>('/categories'),
  create: (data: { name: string; description?: string }) =>
    apiFetch<CategoryDb>('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: { name?: string; description?: string }) =>
    apiFetch<CategoryDb>(`/categories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    apiFetch<{ message: string }>(`/categories/${id}`, {
      method: 'DELETE',
    }),
};

// ─── Requests (Workflows) ─────────────────────────────────────────

export interface AssetRequestDb {
  id: string;
  asset_id: string;
  asset_name: string;
  sku: string;
  user_id: string;
  user_name: string;
  user_email: string;
  status: 'PENDING_DH' | 'PENDING_AM' | 'APPROVED' | 'REJECTED';
  reason?: string;
  dh_approved_by?: string;
  am_approved_by?: string;
  created_at: string;
}

export interface ReturnRequestDb {
  id: string;
  allocation_id: string;
  asset_id: string;
  asset_name: string;
  sku: string;
  user_id: string;
  user_name: string;
  user_email: string;
  status: 'PENDING_AM' | 'APPROVED' | 'REJECTED';
  condition_notes?: string;
  created_at: string;
}

export const requestsApi = {
  listAssets: () => apiFetch<AssetRequestDb[]>('/requests/assets'),
  createAssetRequest: (data: { assetId: string; reason?: string }) =>
    apiFetch<AssetRequestDb>('/requests/assets', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  dhApproveAssetRequest: (id: string) =>
    apiFetch<AssetRequestDb>(`/requests/assets/${id}/dh-approve`, { method: 'PATCH' }),
  amApproveAssetRequest: (id: string) =>
    apiFetch<{ message: string }>(`/requests/assets/${id}/am-approve`, { method: 'PATCH' }),
  rejectAssetRequest: (id: string) =>
    apiFetch<AssetRequestDb>(`/requests/assets/${id}/reject`, { method: 'PATCH' }),

  listReturns: () => apiFetch<ReturnRequestDb[]>('/requests/returns'),
  createReturnRequest: (data: { allocationId: string; conditionNotes?: string }) =>
    apiFetch<ReturnRequestDb>('/requests/returns', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  approveReturnRequest: (id: string) =>
    apiFetch<{ message: string }>(`/requests/returns/${id}/approve`, { method: 'PATCH' }),
  rejectReturnRequest: (id: string) =>
    apiFetch<ReturnRequestDb>(`/requests/returns/${id}/reject`, { method: 'PATCH' }),
};

