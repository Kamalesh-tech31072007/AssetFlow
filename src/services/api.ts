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
  bulkCreate: (data: {
    categoryId: string;
    quantity: number;
    baseName: string;
    skuPrefix: string;
    purchaseDate?: string;
    purchaseCost?: number;
    location?: string;
    warrantyExpiry?: string;
    vendor?: string;
    description?: string;
  }) =>
    apiFetch<{ created: number; assets: unknown[] }>('/assets/bulk', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: unknown) =>
    apiFetch<unknown>(`/assets/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) =>
    apiFetch<{ message: string }>(`/assets/${id}`, { method: 'DELETE' }),
};

// ─── Allocations (Department-Based) ───────────────────────────────

export interface DepartmentAllocationDb {
  id: string;
  department_id: string;
  department_name: string;
  category_id: string;
  category_name: string;
  sku_prefix?: string;
  total_units: number;
  category_allocated_units: number;
  category_available_units: number;
  allocated_units: number;
  created_at: string;
  updated_at: string;
}

export interface AllocationSummary {
  totalDepartments: number;
  totalCategories: number;
  totalAssets: number;
  allocatedUnits: number;
  availableUnits: number;
  utilizationPercent: number;
  allocatedAssets?: number;
  availableAssets?: number;
  activeDepartments: number;
  departmentDistribution: Array<{ department_name: string; allocated_units: number; asset_count?: number }>;
  categoryDistribution: Array<{ category_name: string; total_units: number; allocated_units: number; available_units: number }>;
  monthlyAllocationTrend: Array<{ month: string; month_number: number; allocated_units: number }>;
  departmentCategoryAllocation: Array<{ department_name: string; category_name: string; allocated_units: number }>;
}

export const allocationsApi = {
  list: () => apiFetch<DepartmentAllocationDb[]>('/allocations'),
  summary: () => apiFetch<AllocationSummary>('/allocations/summary'),
  allocate: (data: { categoryId: string; allocations: Array<{ departmentId: string; allocatedUnits: number }> }) =>
    apiFetch<{ category: CategoryDb; allocatedUnits: number }>('/allocations', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  returnAsset: (allocationId: string) =>
    apiFetch<{ message: string }>(`/allocations/return/${allocationId}`, { method: 'POST' }),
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
  email?: string;
  phone?: string;
  head_user_id?: string;
  head_name?: string;
  staff_count?: number;
  asset_count?: number;
  created_at: string;
  updated_at: string;
}

export const departmentsApi = {
  list: () => apiFetch<DepartmentDb[]>('/departments'),
  get: (id: string) => apiFetch<DepartmentDb>(`/departments/${id}`),
  getDeptAssets: (id: string) => apiFetch<unknown[]>(`/departments/${id}/assets`),
  create: (data: { name: string; description?: string; headUserId?: string; email?: string; phone?: string }) =>
    apiFetch<DepartmentDb>('/departments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: { name?: string; description?: string; headUserId?: string; email?: string; phone?: string }) =>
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
  sku_prefix?: string;
  total_units?: number;
  allocated_units?: number;
  available_units?: number;
  asset_count?: number;
  available_count?: number;
  created_at: string;
  updated_at: string;
}

export const categoriesApi = {
  list: () => apiFetch<CategoryDb[]>('/categories'),
  create: (data: { name: string; description?: string; skuPrefix?: string; totalUnits?: number }) =>
    apiFetch<CategoryDb>('/categories', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: { name?: string; description?: string; skuPrefix?: string; totalUnits?: number }) =>
    apiFetch<CategoryDb>(`/categories/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    apiFetch<{ message: string }>(`/categories/${id}`, {
      method: 'DELETE',
    }),
};
