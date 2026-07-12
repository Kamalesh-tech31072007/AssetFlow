import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  authApi,
  usersApi,
  assetsApi,
  allocationsApi,
  bookingsApi,
  maintenanceApi,
  auditApi,
  notificationsApi,
  activityApi,
  departmentsApi,
  categoriesApi,
  requestsApi,
  setToken,
  clearToken,
  getToken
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
  sku: string;
  purchaseDate: string;
  cost: number;
  location: string;
  status: 'Available' | 'Allocated' | 'Under Maintenance' | 'Retired';
  assignedTo?: string; // User ID
  qrCode?: string;
}

export interface Allocation {
  id: string;
  assetId: string;
  assetName: string;
  userId: string;
  userName: string;
  allocatedDate: string;
  dueDate: string;
  status: 'Active' | 'Returned' | 'Overdue';
}

export interface TransferRequest {
  id: string;
  assetId: string;
  assetName: string;
  sku: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
  reason?: string;
  dhApproved: boolean;
  amApproved: boolean;
  requestedBy?: string;
  requestDate?: string;
}

export interface AssetRequest {
  id: string;
  assetId: string;
  assetName: string;
  sku: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: 'Pending DH' | 'Pending AM' | 'Approved' | 'Rejected';
  reason?: string;
  dhApprovedBy?: string;
  amApprovedBy?: string;
  createdAt: string;
}

export interface ReturnRequest {
  id: string;
  allocationId: string;
  assetId: string;
  assetName: string;
  sku: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: 'Pending AM' | 'Approved' | 'Rejected';
  conditionNotes?: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  resourceId: string;
  resourceName: string;
  userId: string;
  userName: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
  status: 'Confirmed' | 'Pending' | 'Cancelled';
}

export interface MaintenanceTicket {
  id: string;
  assetId: string;
  assetName: string;
  issue: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'Approved' | 'Assigned' | 'In Progress' | 'Resolved';
  reportedDate: string;
  resolvedDate?: string;
  reportedBy?: string;
}

export interface AuditCycle {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: 'Scheduled' | 'In Progress' | 'Completed';
  complianceRate?: number;
  discrepanciesCount?: number;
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
  budget?: string;
  description?: string;
}

export interface Category {
  id: string;
  name: string;
  code: string;
  count: number;
  description?: string;
}

interface AppContextType {
  currentUser: User | null;
  users: User[];
  assets: Asset[];
  allocations: Allocation[];
  transferRequests: TransferRequest[];
  bookings: Booking[];
  maintenanceTickets: MaintenanceTicket[];
  auditCycles: AuditCycle[];
  notifications: SystemNotification[];
  activityLogs: ActivityLog[];
  departments: Department[];
  categories: Category[];
  assetRequests: AssetRequest[];
  returnRequests: ReturnRequest[];
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  registerUser: (userData: Omit<User, 'id' | 'role' | 'status'> & { password?: string }) => void;
  verifyOtp: (otp: string) => boolean; // Bypassed structurally
  verifyOtpApi: (email: string, otp: string) => Promise<boolean>;
  promoteEmployee: (userId: string, newRole: UserRole) => void;
  registerAsset: (asset: Omit<Asset, 'id' | 'status'> & { categoryId?: string }) => void;
  allocateAsset: (assetId: string, userId: string, dueDate: string) => void;
  requestTransfer: (assetId: string, toUserId: string, reason?: string) => void;
  approveTransfer: (requestId: string) => void;
  rejectTransfer: (requestId: string) => void;
  returnAsset: (assetId: string) => void;
  createBooking: (booking: Omit<Booking, 'id' | 'userName' | 'status'>) => void;
  updateMaintenanceStatus: (ticketId: string, status: MaintenanceTicket['status']) => void;
  createMaintenanceTicket: (ticket: Omit<MaintenanceTicket, 'id' | 'status' | 'reportedDate'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteAccount: (email: string) => void;
  refreshData: () => Promise<void>;
  createDepartment: (dept: { name: string; description?: string; headUserId?: string }) => Promise<void>;
  updateDepartment: (id: string, dept: { name?: string; description?: string; headUserId?: string }) => Promise<void>;
  deactivateDepartment: (id: string) => Promise<void>;
  createCategory: (cat: { name: string; description?: string }) => Promise<void>;
  updateCategory: (id: string, cat: { name?: string; description?: string }) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  createAuditCycle: (audit: { name: string; description?: string; startDate: string; endDate: string }) => Promise<void>;
  submitAuditRecord: (cycleId: string, record: { assetId: string; isFound: boolean; conditionNotes?: string; discrepancy?: string }) => Promise<void>;
  getAuditRecords: (cycleId: string) => Promise<any[]>;
  requestAsset: (assetId: string, reason?: string) => Promise<void>;
  requestReturn: (allocationId: string, conditionNotes?: string) => Promise<void>;
  approveAssetRequestDH: (requestId: string) => Promise<void>;
  approveAssetRequestAM: (requestId: string) => Promise<void>;
  rejectAssetRequest: (requestId: string) => Promise<void>;
  approveReturnAM: (requestId: string) => Promise<void>;
  rejectReturnAM: (requestId: string) => Promise<void>;
  approveTransferDH: (requestId: string) => Promise<void>;
  approveTransferAM: (requestId: string) => Promise<void>;
  rejectTransferRequest: (requestId: string) => Promise<void>;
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
  sku: dbAsset.sku,
  purchaseDate: dbAsset.purchase_date ? dbAsset.purchase_date.split('T')[0] : '',
  cost: Number(dbAsset.purchase_cost || 0),
  location: dbAsset.location || '',
  status: mapAssetStatusFromDb(dbAsset.status),
  assignedTo: dbAsset.assigned_to || undefined,
  qrCode: dbAsset.qr_code || '',
});

const mapAllocationFromDb = (dbAlloc: any): Allocation => ({
  id: dbAlloc.id,
  assetId: dbAlloc.asset_id,
  assetName: dbAlloc.asset_name,
  userId: dbAlloc.user_id,
  userName: dbAlloc.user_name,
  allocatedDate: dbAlloc.allocated_date ? dbAlloc.allocated_date.split('T')[0] : '',
  dueDate: dbAlloc.due_date ? dbAlloc.due_date.split('T')[0] : '',
  status: dbAlloc.status === 'RETURNED' ? 'Returned' : dbAlloc.status === 'OVERDUE' ? 'Overdue' : 'Active',
});

const mapTransferFromDb = (dbTr: any): TransferRequest => ({
  id: dbTr.id,
  assetId: dbTr.asset_id,
  assetName: dbTr.asset_name,
  sku: dbTr.sku || '',
  fromUserId: dbTr.from_user_id,
  fromUserName: dbTr.from_user_name,
  toUserId: dbTr.to_user_id,
  toUserName: dbTr.to_user_name,
  status: dbTr.status === 'APPROVED' ? 'Approved' : dbTr.status === 'REJECTED' ? 'Rejected' : dbTr.status === 'CANCELLED' ? 'Cancelled' : 'Pending',
  reason: dbTr.reason || '',
  dhApproved: !!dbTr.dh_approved,
  amApproved: !!dbTr.am_approved,
  requestedBy: dbTr.requested_by || '',
  requestDate: dbTr.created_at ? dbTr.created_at.split('T')[0] : '',
});

const mapAssetRequestFromDb = (dbReq: any): AssetRequest => ({
  id: dbReq.id,
  assetId: dbReq.asset_id,
  assetName: dbReq.asset_name,
  sku: dbReq.sku || '',
  userId: dbReq.user_id,
  userName: dbReq.user_name || '',
  userEmail: dbReq.user_email || '',
  status: dbReq.status === 'PENDING_DH' ? 'Pending DH' : dbReq.status === 'PENDING_AM' ? 'Pending AM' : dbReq.status === 'APPROVED' ? 'Approved' : 'Rejected',
  reason: dbReq.reason || '',
  dhApprovedBy: dbReq.dh_approved_by || undefined,
  amApprovedBy: dbReq.am_approved_by || undefined,
  createdAt: dbReq.created_at ? dbReq.created_at.split('T')[0] : '',
});

const mapReturnRequestFromDb = (dbReq: any): ReturnRequest => ({
  id: dbReq.id,
  allocationId: dbReq.allocation_id,
  assetId: dbReq.asset_id,
  assetName: dbReq.asset_name,
  sku: dbReq.sku || '',
  userId: dbReq.user_id,
  userName: dbReq.user_name || '',
  userEmail: dbReq.user_email || '',
  status: dbReq.status === 'PENDING_AM' ? 'Pending AM' : dbReq.status === 'APPROVED' ? 'Approved' : 'Rejected',
  conditionNotes: dbReq.condition_notes || '',
  createdAt: dbReq.created_at ? dbReq.created_at.split('T')[0] : '',
});

const mapBookingFromDb = (dbBk: any): Booking => ({
  id: dbBk.id,
  resourceId: dbBk.resource_id,
  resourceName: dbBk.resource_name,
  userId: dbBk.user_id,
  userName: dbBk.user_name,
  date: dbBk.booking_date ? dbBk.booking_date.split('T')[0] : '',
  startTime: dbBk.start_time ? dbBk.start_time.substring(0, 5) : '09:00',
  endTime: dbBk.end_time ? dbBk.end_time.substring(0, 5) : '17:00',
  purpose: dbBk.purpose || '',
  status: dbBk.status === 'CONFIRMED' ? 'Confirmed' : dbBk.status === 'CANCELLED' ? 'Cancelled' : 'Pending',
});

const mapMaintenanceFromDb = (dbMt: any): MaintenanceTicket => ({
  id: dbMt.id,
  assetId: dbMt.asset_id,
  assetName: dbMt.asset_name,
  issue: dbMt.issue,
  priority: dbMt.priority === 'LOW' ? 'Low' : dbMt.priority === 'HIGH' || dbMt.priority === 'CRITICAL' ? 'High' : 'Medium',
  status: mapMaintenanceStatusFromDb(dbMt.status),
  reportedDate: dbMt.reported_date ? dbMt.reported_date.split('T')[0] : '',
  resolvedDate: dbMt.resolved_date ? dbMt.resolved_date.split('T')[0] : undefined,
  reportedBy: dbMt.reported_by || '',
});

const mapMaintenanceStatusFromDb = (status: string): MaintenanceTicket['status'] => {
  switch (status) {
    case 'PENDING': return 'Pending';
    case 'APPROVED': return 'Approved';
    case 'ASSIGNED': return 'Assigned';
    case 'IN_PROGRESS': return 'In Progress';
    case 'RESOLVED': return 'Resolved';
    default: return 'Pending';
  }
};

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

const mapAuditCycleFromDb = (dbAc: any): AuditCycle => ({
  id: dbAc.id,
  name: dbAc.name,
  startDate: dbAc.start_date ? dbAc.start_date.split('T')[0] : '',
  endDate: dbAc.end_date ? dbAc.end_date.split('T')[0] : '',
  status: dbAc.status === 'IN_PROGRESS' ? 'In Progress' : dbAc.status === 'COMPLETED' ? 'Completed' : 'Scheduled',
  complianceRate: dbAc.compliance_rate ? Number(dbAc.compliance_rate) : undefined,
  discrepanciesCount: dbAc.discrepancies_count || 0,
});

// ─── Context Provider ───────────────────────────────────────────────

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [transferRequests, setTransferRequests] = useState<TransferRequest[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [maintenanceTickets, setMaintenanceTickets] = useState<MaintenanceTicket[]>([]);
  const [auditCycles, setAuditCycles] = useState<AuditCycle[]>([]);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [assetRequests, setAssetRequests] = useState<AssetRequest[]>([]);
  const [returnRequests, setReturnRequests] = useState<ReturnRequest[]>([]);

  // Refresh all state fields from backend APIs
  const refreshData = async () => {
    if (!getToken()) return;

    try {
      const [
        fetchedUsers,
        fetchedAssets,
        fetchedAllocations,
        fetchedTransfers,
        fetchedBookings,
        fetchedMaintenance,
        fetchedAudits,
        fetchedNotifications,
        fetchedDepts,
        fetchedCategories,
        fetchedAssetReqs,
        fetchedReturnReqs,
      ] = await Promise.all([
        usersApi.list().catch(() => []),
        assetsApi.list().catch(() => []),
        allocationsApi.list().catch(() => []),
        allocationsApi.transfers().catch(() => []),
        bookingsApi.list().catch(() => []),
        maintenanceApi.list().catch(() => []),
        auditApi.list().catch(() => []),
        notificationsApi.list().catch(() => []),
        departmentsApi.list().catch(() => []),
        categoriesApi.list().catch(() => []),
        requestsApi.listAssets().catch(() => []),
        requestsApi.listReturns().catch(() => []),
      ]);

      // Translate database formats to standard context representations
      setUsers(fetchedUsers.map((u: any) => ({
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

      setAssets(fetchedAssets.map(mapAssetFromDb));
      setAllocations(fetchedAllocations.map(mapAllocationFromDb));
      setTransferRequests(fetchedTransfers.map(mapTransferFromDb));
      setBookings(fetchedBookings.map(mapBookingFromDb));
      setMaintenanceTickets(fetchedMaintenance.map(mapMaintenanceFromDb));
      setAuditCycles(fetchedAudits.map(mapAuditCycleFromDb));
      setNotifications(fetchedNotifications.map(mapNotificationFromDb));
      setAssetRequests(fetchedAssetReqs.map(mapAssetRequestFromDb));
      setReturnRequests(fetchedReturnReqs.map(mapReturnRequestFromDb));

      // Map departments
      setDepartments(fetchedDepts.map((d: any) => ({
        id: d.id,
        name: d.name,
        headName: d.head_name || 'None Assigned',
        headUserId: d.head_user_id || undefined,
        staffCount: fetchedUsers.filter((u: any) => u.department_id === d.id).length,
        budget: d.description ? (d.description.match(/\$[0-9,]+/)?.[0] || '$100,000') : '$100,000',
        description: d.description || '',
      })));

      // Map categories
      setCategories(fetchedCategories.map((c: any) => ({
        id: c.id,
        name: c.name,
        code: c.name.substring(0, 3).toUpperCase(),
        count: Number(c.asset_count || 0),
        description: c.description || '',
      })));

      // Activity logs loaded conditionally if ADMIN
      const me = await authApi.me();
      if (me.role === 'ADMIN') {
        const fetchedLogs = await activityApi.list().catch(() => []);
        setActivityLogs(fetchedLogs.map(mapLogFromDb));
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
    setTransferRequests([]);
    setBookings([]);
    setMaintenanceTickets([]);
    setAuditCycles([]);
    setNotifications([]);
    setActivityLogs([]);
  };

  // Kept interface-compatible (registers unverified user, actual verification on OTP screen)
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

  // Used by existing OTP router verification checks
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
      });
      await refreshData();
    } catch (err) {
      alert('Failed to register asset: ' + (err as Error).message);
    }
  };

  const allocateAsset = async (assetId: string, userId: string, dueDate: string) => {
    try {
      await allocationsApi.allocate({ assetId, userId, dueDate });
      await refreshData();
    } catch (err) {
      alert('Failed to allocate asset: ' + (err as Error).message);
    }
  };

  const requestTransfer = async (assetId: string, toUserId: string) => {
    try {
      await allocationsApi.requestTransfer({ assetId, toUserId });
      await refreshData();
    } catch (err) {
      alert('Failed to request transfer: ' + (err as Error).message);
    }
  };

  const approveTransfer = async (requestId: string) => {
    try {
      await allocationsApi.updateTransfer(requestId, 'APPROVED');
      await refreshData();
    } catch (err) {
      alert('Failed to approve transfer: ' + (err as Error).message);
    }
  };

  const rejectTransfer = async (requestId: string) => {
    try {
      await allocationsApi.updateTransfer(requestId, 'REJECTED');
      await refreshData();
    } catch (err) {
      alert('Failed to reject transfer: ' + (err as Error).message);
    }
  };

  const returnAsset = async (assetId: string) => {
    try {
      // Find the active allocation for this asset
      const activeAlloc = allocations.find((al) => al.assetId === assetId && al.status === 'Active');
      if (activeAlloc) {
        await allocationsApi.returnAsset(activeAlloc.id);
        await refreshData();
      }
    } catch (err) {
      alert('Failed to return asset: ' + (err as Error).message);
    }
  };

  const createBooking = async (booking: Omit<Booking, 'id' | 'userName' | 'status'>) => {
    try {
      await bookingsApi.create({
        resourceId: booking.resourceId,
        resourceName: booking.resourceName,
        bookingDate: booking.date,
        startTime: booking.startTime,
        endTime: booking.endTime,
        purpose: booking.purpose,
      });
      await refreshData();
    } catch (err) {
      alert('Failed to create booking: ' + (err as Error).message);
    }
  };

  const updateMaintenanceStatus = async (ticketId: string, status: MaintenanceTicket['status']) => {
    try {
      let dbStatus = 'PENDING';
      switch (status) {
        case 'Approved': dbStatus = 'APPROVED'; break;
        case 'Assigned': dbStatus = 'ASSIGNED'; break;
        case 'In Progress': dbStatus = 'IN_PROGRESS'; break;
        case 'Resolved': dbStatus = 'RESOLVED'; break;
      }
      await maintenanceApi.updateStatus(ticketId, dbStatus);
      await refreshData();
    } catch (err) {
      alert('Failed to update maintenance status: ' + (err as Error).message);
    }
  };

  const createMaintenanceTicket = async (ticket: Omit<MaintenanceTicket, 'id' | 'status' | 'reportedDate'>) => {
    try {
      await maintenanceApi.create({
        assetId: ticket.assetId,
        issue: ticket.issue,
        priority: ticket.priority.toUpperCase(),
      });
      await refreshData();
    } catch (err) {
      alert('Failed to create maintenance ticket: ' + (err as Error).message);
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
    // Optional stub, call logout if user deletes themselves
    logout();
  };

  const createDepartment = async (dept: { name: string; description?: string; headUserId?: string }) => {
    try {
      await departmentsApi.create(dept);
      await refreshData();
    } catch (err: any) {
      alert('Failed to create department: ' + err.message);
    }
  };

  const updateDepartment = async (id: string, dept: { name?: string; description?: string; headUserId?: string }) => {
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

  const createCategory = async (cat: { name: string; description?: string }) => {
    try {
      await categoriesApi.create(cat);
      await refreshData();
    } catch (err: any) {
      alert('Failed to create category: ' + err.message);
    }
  };

  const updateCategory = async (id: string, cat: { name?: string; description?: string }) => {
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

  const createAuditCycle = async (audit: { name: string; description?: string; startDate: string; endDate: string }) => {
    try {
      await auditApi.create(audit);
      await refreshData();
    } catch (err: any) {
      alert('Failed to create audit cycle: ' + err.message);
    }
  };

  const submitAuditRecord = async (cycleId: string, record: { assetId: string; isFound: boolean; conditionNotes?: string; discrepancy?: string }) => {
    try {
      await auditApi.submitRecord(cycleId, record);
      await refreshData();
    } catch (err: any) {
      alert('Failed to submit audit record: ' + err.message);
    }
  };

  const getAuditRecords = async (cycleId: string) => {
    try {
      return await auditApi.getRecords(cycleId);
    } catch (err: any) {
      console.error(err);
      return [];
    }
  };

  const requestAsset = async (assetId: string, reason?: string) => {
    try {
      await requestsApi.createAssetRequest({ assetId, reason });
      await refreshData();
    } catch (err: any) {
      alert('Failed to request asset: ' + err.message);
    }
  };

  const requestReturn = async (allocationId: string, conditionNotes?: string) => {
    try {
      await requestsApi.createReturnRequest({ allocationId, conditionNotes });
      await refreshData();
    } catch (err: any) {
      alert('Failed to request return: ' + err.message);
    }
  };

  const approveAssetRequestDH = async (requestId: string) => {
    try {
      await requestsApi.dhApproveAssetRequest(requestId);
      await refreshData();
    } catch (err: any) {
      alert('Failed to approve request: ' + err.message);
    }
  };

  const approveAssetRequestAM = async (requestId: string) => {
    try {
      await requestsApi.amApproveAssetRequest(requestId);
      await refreshData();
    } catch (err: any) {
      alert('Failed to confirm request: ' + err.message);
    }
  };

  const rejectAssetRequest = async (requestId: string) => {
    try {
      await requestsApi.rejectAssetRequest(requestId);
      await refreshData();
    } catch (err: any) {
      alert('Failed to reject request: ' + err.message);
    }
  };

  const approveReturnAM = async (requestId: string) => {
    try {
      await requestsApi.approveReturnRequest(requestId);
      await refreshData();
    } catch (err: any) {
      alert('Failed to approve return: ' + err.message);
    }
  };

  const rejectReturnAM = async (requestId: string) => {
    try {
      await requestsApi.rejectReturnRequest(requestId);
      await refreshData();
    } catch (err: any) {
      alert('Failed to reject return: ' + err.message);
    }
  };

  const approveTransferDH = async (requestId: string) => {
    try {
      await allocationsApi.dhApproveTransfer(requestId);
      await refreshData();
    } catch (err: any) {
      alert('Failed to approve transfer: ' + err.message);
    }
  };

  const approveTransferAM = async (requestId: string) => {
    try {
      await allocationsApi.amApproveTransfer(requestId);
      await refreshData();
    } catch (err: any) {
      alert('Failed to complete transfer: ' + err.message);
    }
  };

  const rejectTransferRequest = async (requestId: string) => {
    try {
      await allocationsApi.rejectTransfer(requestId);
      await refreshData();
    } catch (err: any) {
      alert('Failed to reject transfer: ' + err.message);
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
        transferRequests,
        bookings,
        maintenanceTickets,
        auditCycles,
        notifications,
        activityLogs,
        departments,
        categories,
        assetRequests,
        returnRequests,
        login,
        logout,
        registerUser,
        verifyOtp,
        verifyOtpApi,
        promoteEmployee,
        registerAsset,
        allocateAsset,
        requestTransfer,
        approveTransfer,
        rejectTransfer,
        returnAsset,
        createBooking,
        updateMaintenanceStatus,
        createMaintenanceTicket,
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
        createAuditCycle,
        submitAuditRecord,
        getAuditRecords,
        requestAsset,
        requestReturn,
        approveAssetRequestDH,
        approveAssetRequestAM,
        rejectAssetRequest,
        approveReturnAM,
        rejectReturnAM,
        approveTransferDH,
        approveTransferAM,
        rejectTransferRequest,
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
