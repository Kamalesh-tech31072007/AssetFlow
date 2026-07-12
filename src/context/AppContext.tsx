import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  authApi,
  usersApi,
  assetsApi,
  allocationsApi,
  notificationsApi,
  activityApi,
  departmentsApi,
  categoriesApi,
  setToken,
  clearToken,
  getToken,
  type AllocationSummary,
} from '../services/api';

export type UserRole = 'Administrator' | 'Asset Manager' | 'Department Head' | 'Employee';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: UserRole;
  departmentId?: string;
  departmentName?: string;
  department?: string;
  status: 'Active' | 'Inactive';
}

export interface Asset {
  id: string;
  name: string;
  category: string;
  categoryId?: string;
  sku: string;
  purchaseDate: string;
  cost: number;
  location: string;
  status: 'Available' | 'Allocated' | 'Under Maintenance' | 'Retired';
  vendor?: string;
  warrantyExpiry?: string;
  qrCode?: string;
  allocatedDeptId?: string;
  allocatedDeptName?: string;
}

export interface DepartmentAllocation {
  id: string;
  categoryId: string;
  categoryName: string;
  skuPrefix?: string;
  departmentId: string;
  departmentName: string;
  totalUnits: number;
  allocatedUnits: number;
  categoryAllocatedUnits: number;
  categoryAvailableUnits: number;
  allocatedAt: string;
  status: 'Active';
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'system' | 'booking' | 'maintenance' | 'allocation';
  timestamp: string;
  read: boolean;
}

export interface ActivityLog {
  id: string;
  userEmail: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface Department {
  id: string;
  name: string;
  headName?: string;
  headUserId?: string;
  staffCount: number;
  assetCount: number;
  email?: string;
  phone?: string;
  description?: string;
}

export interface Category {
  id: string;
  name: string;
  code: string;
  count: number;
  availableCount: number;
  allocatedUnits: number;
  skuPrefix?: string;
  totalUnits?: number;
  description?: string;
}

interface AppContextType {
  currentUser: User | null;
  users: User[];
  assets: Asset[];
  allocations: DepartmentAllocation[];
  allocationSummary: AllocationSummary | null;
  notifications: SystemNotification[];
  activityLogs: ActivityLog[];
  departments: Department[];
  categories: Category[];
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  registerUser: (userData: Omit<User, 'id' | 'role' | 'status'> & { password?: string }) => void;
  verifyOtp: (otp: string) => boolean;
  verifyOtpApi: (email: string, otp: string) => Promise<boolean>;
  promoteEmployee: (userId: string, newRole: UserRole) => void;
  registerAsset: (asset: Omit<Asset, 'id' | 'status'> & { categoryId?: string }) => Promise<void>;
  bulkRegisterAssets: (data: {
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
  }) => Promise<{ created: number }>;
  allocateAssetToDept: (categoryId: string, allocations: Array<{ departmentId: string; allocatedUnits: number }>) => Promise<void>;
  returnAssetFromDept: (allocationId: string) => Promise<void>;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteAccount: (email: string) => void;
  refreshData: () => Promise<void>;
  createDepartment: (dept: { name: string; description?: string; headUserId?: string; email?: string; phone?: string }) => Promise<void>;
  updateDepartment: (id: string, dept: { name?: string; description?: string; headUserId?: string; email?: string; phone?: string }) => Promise<void>;
  deactivateDepartment: (id: string) => Promise<void>;
  createCategory: (cat: { name: string; description?: string; skuPrefix?: string; totalUnits?: number }) => Promise<void>;
  updateCategory: (id: string, cat: { name?: string; description?: string; skuPrefix?: string; totalUnits?: number }) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  assignUserDepartment: (userId: string, departmentId: string | null) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// ─── Role / Status Mappers ──────────────────────────────────────────

const mapRoleFromDb = (dbRole: string): UserRole => {
  switch (dbRole) {
    case 'ADMIN': return 'Administrator';
    case 'ASSET_MANAGER': return 'Asset Manager';
    case 'DEPARTMENT_HEAD': return 'Department Head';
    default: return 'Employee';
  }
};

const mapRoleToDb = (role: UserRole): string => {
  switch (role) {
    case 'Administrator': return 'ADMIN';
    case 'Asset Manager': return 'ASSET_MANAGER';
    case 'Department Head': return 'DEPARTMENT_HEAD';
    default: return 'EMPLOYEE';
  }
};

const mapStatusFromDb = (dbStatus: string): 'Active' | 'Inactive' => {
  return dbStatus === 'ACTIVE' ? 'Active' : 'Inactive';
};

const mapAssetStatusFromDb = (status: string): Asset['status'] => {
  switch (status) {
    case 'AVAILABLE': return 'Available';
    case 'ALLOCATED': return 'Allocated';
    case 'UNDER_MAINTENANCE': return 'Under Maintenance';
    case 'RETIRED': return 'Retired';
    default: return 'Available';
  }
};

const mapAssetFromDb = (dbAsset: any): Asset => ({
  id: dbAsset.id,
  name: dbAsset.name,
  category: dbAsset.category_name || 'General',
  categoryId: dbAsset.category_id || undefined,
  sku: dbAsset.sku,
  purchaseDate: dbAsset.purchase_date ? dbAsset.purchase_date.split('T')[0] : '',
  cost: Number(dbAsset.purchase_cost || 0),
  location: dbAsset.location || '',
  status: mapAssetStatusFromDb(dbAsset.status),
  vendor: dbAsset.vendor || undefined,
  warrantyExpiry: dbAsset.warranty_expiry ? dbAsset.warranty_expiry.split('T')[0] : undefined,
  qrCode: dbAsset.qr_code || '',
  allocatedDeptId: dbAsset.allocated_dept_id || undefined,
  allocatedDeptName: dbAsset.allocated_dept_name || undefined,
});

const mapAllocationFromDb = (dbAlloc: any): DepartmentAllocation => ({
  id: dbAlloc.id,
  categoryId: dbAlloc.category_id,
  categoryName: dbAlloc.category_name,
  skuPrefix: dbAlloc.sku_prefix || undefined,
  departmentId: dbAlloc.department_id,
  departmentName: dbAlloc.department_name,
  totalUnits: Number(dbAlloc.total_units || 0),
  allocatedUnits: Number(dbAlloc.allocated_units || 0),
  categoryAllocatedUnits: Number(dbAlloc.category_allocated_units || 0),
  categoryAvailableUnits: Number(dbAlloc.category_available_units || 0),
  allocatedAt: dbAlloc.updated_at ? dbAlloc.updated_at.split('T')[0] : '',
  status: 'Active',
});

const mapNotificationFromDb = (dbNt: any): SystemNotification => ({
  id: dbNt.id,
  title: dbNt.title,
  message: dbNt.message,
  type: mapNotificationTypeFromDb(dbNt.type),
  timestamp: formatTimestamp(dbNt.created_at),
  read: dbNt.is_read,
});

const mapNotificationTypeFromDb = (type: string): SystemNotification['type'] => {
  switch (type) {
    case 'BOOKING': return 'booking';
    case 'MAINTENANCE': return 'maintenance';
    case 'ALLOCATION':
    case 'TRANSFER':
      return 'allocation';
    default: return 'system';
  }
};

const formatTimestamp = (isoString: string): string => {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Date(isoString).toLocaleDateString();
};

const mapLogFromDb = (dbLog: any): ActivityLog => ({
  id: dbLog.id,
  userEmail: dbLog.user_email || 'system@assetflow.com',
  action: dbLog.action,
  details: dbLog.details || '',
  timestamp: dbLog.created_at ? dbLog.created_at.replace('T', ' ').substring(0, 16) : '',
});

// ─── Context Provider ───────────────────────────────────────────────

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [allocations, setAllocations] = useState<DepartmentAllocation[]>([]);
  const [allocationSummary, setAllocationSummary] = useState<AllocationSummary | null>(null);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Refresh all state fields from backend APIs
  const refreshData = async () => {
    if (!getToken()) return;

    try {
      const [
        fetchedUsers,
        fetchedAssets,
        fetchedAllocations,
        fetchedSummary,
        fetchedNotifications,
        fetchedDepts,
        fetchedCategories,
      ] = await Promise.all([
        usersApi.list().catch(() => []),
        assetsApi.list().catch(() => []),
        allocationsApi.list().catch(() => []),
        allocationsApi.summary().catch(() => null),
        notificationsApi.list().catch(() => []),
        departmentsApi.list().catch(() => []),
        categoriesApi.list().catch(() => []),
      ]);

      // Translate database formats to standard context representations
      setUsers((fetchedUsers as any[]).map((u: any) => ({
        id: u.id,
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        role: mapRoleFromDb(u.role),
        status: mapStatusFromDb(u.status),
        departmentId: u.departmentId,
        departmentName: u.departmentName,
        department: u.departmentName,
      })));

      setAssets((fetchedAssets as any[]).map(mapAssetFromDb));
      setAllocations((fetchedAllocations as any[]).map(mapAllocationFromDb));
      if (fetchedSummary) setAllocationSummary(fetchedSummary as AllocationSummary);
      setNotifications((fetchedNotifications as any[]).map(mapNotificationFromDb));

      // Map departments
      setDepartments((fetchedDepts as any[]).map((d: any) => ({
        id: d.id,
        name: d.name,
        headName: d.head_name || 'None Assigned',
        headUserId: d.head_user_id || undefined,
        staffCount: Number(d.staff_count || 0),
        assetCount: Number(d.asset_count || 0),
        email: d.email || undefined,
        phone: d.phone || undefined,
        description: d.description || '',
      })));

      // Map categories
      setCategories((fetchedCategories as any[]).map((c: any) => ({
        id: c.id,
        name: c.name,
        code: c.sku_prefix || c.name.substring(0, 3).toUpperCase(),
        count: Number(c.asset_count || 0),
        availableCount: Number(c.available_count || 0),
        allocatedUnits: Number(c.allocated_units || 0),
        skuPrefix: c.sku_prefix || undefined,
        totalUnits: Number(c.total_units || 0),
        description: c.description || '',
      })));

      // Activity logs loaded conditionally if ADMIN
      const me = await authApi.me();
      if (me.role === 'ADMIN') {
        const fetchedLogs = await activityApi.list().catch(() => []);
        setActivityLogs((fetchedLogs as any[]).map(mapLogFromDb));
      }

    } catch (err) {
      console.error('Failed to load application data:', err);
    }
  };

  // Restore session on startup
  useEffect(() => {
    const restoreSession = async () => {
      const token = getToken();
      if (token) {
        try {
          const profile = await authApi.me();
          setCurrentUser({
            id: profile.id,
            firstName: profile.firstName,
            lastName: profile.lastName,
            email: profile.email,
            role: mapRoleFromDb(profile.role),
            status: mapStatusFromDb(profile.status),
            departmentId: profile.departmentId,
            departmentName: profile.departmentName,
            department: profile.departmentName,
          });
          await refreshData();
        } catch (err) {
          console.warn('Session restoration failed:', err);
          logout();
        }
      }
    };
    restoreSession();
  }, []);

  const login = async (email: string, passwordHash: string): Promise<boolean> => {
    try {
      const res = await authApi.login(email, passwordHash);
      setToken(res.token);
      setCurrentUser({
        id: res.user.id,
        firstName: res.user.firstName,
        lastName: res.user.lastName,
        email: res.user.email,
        role: mapRoleFromDb(res.user.role),
        status: mapStatusFromDb(res.user.status),
        departmentId: res.user.departmentId,
      });
      // Trigger full refresh with new token context
      setTimeout(() => {
        refreshData();
      }, 50);
      return true;
    } catch (err: any) {
      throw err;
    }
  };

  const logout = () => {
    clearToken();
    setCurrentUser(null);
    setUsers([]);
    setAssets([]);
    setAllocations([]);
    setAllocationSummary(null);
    setNotifications([]);
    setActivityLogs([]);
    setDepartments([]);
    setCategories([]);
  };

  const registerUser = async (userData: Omit<User, 'id' | 'role' | 'status'> & { password?: string }) => {
    try {
      await authApi.register({
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        password: userData.password || '',
        confirmPassword: userData.password || '',
      });
    } catch (err: any) {
      throw err;
    }
  };

  const verifyOtp = (otp: string): boolean => {
    // Structural compatibility only. The component should use verifyOtpApi directly
    return true;
  };

  const verifyOtpApi = async (email: string, otp: string): Promise<boolean> => {
    try {
      await authApi.verifyOtp(email, otp);
      return true;
    } catch (err: any) {
      throw err;
    }
  };

  const promoteEmployee = async (userId: string, newRole: UserRole) => {
    try {
      await usersApi.updateRole(userId, mapRoleToDb(newRole));
      await refreshData();
    } catch (err) {
      alert('Failed to promote user: ' + (err as Error).message);
    }
  };

  const registerAsset = async (asset: Omit<Asset, 'id' | 'status'> & { categoryId?: string }) => {
    try {
      await assetsApi.create({
        name: asset.name,
        sku: asset.sku,
        purchaseDate: asset.purchaseDate,
        purchaseCost: asset.cost,
        location: asset.location,
        categoryId: asset.categoryId,
        vendor: asset.vendor,
        warrantyExpiry: asset.warrantyExpiry,
      });
      await refreshData();
    } catch (err) {
      alert('Failed to register asset: ' + (err as Error).message);
      throw err;
    }
  };

  const bulkRegisterAssets = async (data: {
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
  }): Promise<{ created: number }> => {
    try {
      const result = await assetsApi.bulkCreate(data);
      await refreshData();
      return result;
    } catch (err) {
      alert('Failed to bulk register assets: ' + (err as Error).message);
      throw err;
    }
  };

  const allocateAssetToDept = async (categoryId: string, allocations: Array<{ departmentId: string; allocatedUnits: number }>) => {
    try {
      await allocationsApi.allocate({ categoryId, allocations });
      await refreshData();
    } catch (err) {
      alert('Failed to allocate category units: ' + (err as Error).message);
      throw err;
    }
  };

  const returnAssetFromDept = async (allocationId: string) => {
    try {
      await allocationsApi.returnAsset(allocationId);
      await refreshData();
    } catch (err) {
      alert('Failed to return asset: ' + (err as Error).message);
      throw err;
    }
  };

  const markNotificationRead = async (id: string) => {
    try {
      await notificationsApi.markRead(id);
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await notificationsApi.markAllRead();
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteAccount = async (email: string) => {
    logout();
  };

  const createDepartment = async (dept: { name: string; description?: string; headUserId?: string; email?: string; phone?: string }) => {
    try {
      await departmentsApi.create(dept);
      await refreshData();
    } catch (err: any) {
      alert('Failed to create department: ' + err.message);
    }
  };

  const updateDepartment = async (id: string, dept: { name?: string; description?: string; headUserId?: string; email?: string; phone?: string }) => {
    try {
      await departmentsApi.update(id, dept);
      await refreshData();
    } catch (err: any) {
      alert('Failed to update department: ' + err.message);
    }
  };

  const deactivateDepartment = async (id: string) => {
    try {
      await departmentsApi.delete(id);
      await refreshData();
    } catch (err: any) {
      alert('Failed to deactivate department: ' + err.message);
    }
  };

  const createCategory = async (cat: { name: string; description?: string; skuPrefix?: string; totalUnits?: number }) => {
    try {
      await categoriesApi.create(cat);
      await refreshData();
    } catch (err: any) {
      alert('Failed to create category: ' + err.message);
    }
  };

  const updateCategory = async (id: string, cat: { name?: string; description?: string; skuPrefix?: string; totalUnits?: number }) => {
    try {
      await categoriesApi.update(id, cat);
      await refreshData();
    } catch (err: any) {
      alert('Failed to update category: ' + err.message);
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      await categoriesApi.delete(id);
      await refreshData();
    } catch (err: any) {
      alert('Failed to delete category: ' + err.message);
    }
  };

  const assignUserDepartment = async (userId: string, departmentId: string | null) => {
    try {
      await usersApi.updateDepartment(userId, departmentId);
      await refreshData();
    } catch (err: any) {
      alert('Failed to assign user department: ' + err.message);
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        assets,
        allocations,
        allocationSummary,
        notifications,
        activityLogs,
        departments,
        categories,
        login,
        logout,
        registerUser,
        verifyOtp,
        verifyOtpApi,
        promoteEmployee,
        registerAsset,
        bulkRegisterAssets,
        allocateAssetToDept,
        returnAssetFromDept,
        markNotificationRead,
        markAllNotificationsRead,
        deleteAccount,
        refreshData,
        createDepartment,
        updateDepartment,
        deactivateDepartment,
        createCategory,
        updateCategory,
        deleteCategory,
        assignUserDepartment,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
