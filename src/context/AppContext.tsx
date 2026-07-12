import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 'Administrator' | 'Asset Manager' | 'Department Head' | 'Employee';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: UserRole;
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
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  requestDate: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Transferred';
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
  status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled' | 'Confirmed' | 'Pending';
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
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  registerUser: (userData: Omit<User, 'id' | 'role' | 'status'> & { password?: string }) => void;
  verifyOtp: (otp: string) => boolean;
  promoteEmployee: (userId: string, newRole: UserRole) => void;
  registerAsset: (asset: Omit<Asset, 'id' | 'status'>) => void;
  allocateAsset: (assetId: string, userId: string, dueDate: string) => void;
  requestTransfer: (assetId: string, toUserId: string) => void;
  approveTransfer: (requestId: string) => void;
  rejectTransfer: (requestId: string) => void;
  returnAsset: (assetId: string) => void;
  createBooking: (booking: Omit<Booking, 'id' | 'userName' | 'status'>) => void;
  updateBooking: (bookingId: string, updates: Partial<Booking>) => void;
  updateMaintenanceStatus: (ticketId: string, status: MaintenanceTicket['status']) => void;
  createMaintenanceTicket: (ticket: Omit<MaintenanceTicket, 'id' | 'status' | 'reportedDate'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteAccount: (email: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Initial Seed Data
const defaultUsers: User[] = [
  { id: 'u-1', firstName: 'System', lastName: 'Administrator', email: 'admin@assetflow.com', role: 'Administrator', department: 'IT Operations', status: 'Active' },
  { id: 'u-2', firstName: 'Sarah', lastName: 'Connor', email: 'sarah@assetflow.com', role: 'Asset Manager', department: 'Procurement', status: 'Active' },
  { id: 'u-3', firstName: 'John', lastName: 'Doe', email: 'john@assetflow.com', role: 'Department Head', department: 'Engineering', status: 'Active' },
  { id: 'u-4', firstName: 'Alex', lastName: 'Smith', email: 'alex@assetflow.com', role: 'Employee', department: 'Product Design', status: 'Active' },
];

const defaultAssets: Asset[] = [
  { id: 'a-1', name: 'MacBook Pro M3 Max 16"', category: 'Laptops', sku: 'LAP-MBP3M-001', purchaseDate: '2025-10-15', cost: 3499, location: 'HQ - 4th Floor', status: 'Allocated', assignedTo: 'u-4', qrCode: 'QR_LAP_MBP3M_001' },
  { id: 'a-2', name: 'iPad Pro 12.9" M2', category: 'Tablets', sku: 'TAB-IPP2-042', purchaseDate: '2026-01-10', cost: 1199, location: 'HQ - 3rd Floor', status: 'Available', qrCode: 'QR_TAB_IPP2_042' },
  { id: 'a-3', name: 'Dell UltraSharp 32" 4K Monitor', category: 'Displays', sku: 'DIS-DELL32-108', purchaseDate: '2025-05-20', cost: 899, location: 'HQ - 4th Floor', status: 'Allocated', assignedTo: 'u-3', qrCode: 'QR_DIS_DELL32_108' },
  { id: 'a-4', name: 'Herman Miller Aeron Chair', category: 'Furniture', sku: 'FUR-HMA-512', purchaseDate: '2024-03-12', cost: 1450, location: 'HQ - 2nd Floor', status: 'Allocated', assignedTo: 'u-2', qrCode: 'QR_FUR_HMA_512' },
  { id: 'a-5', name: 'Conference Room Alpha A/V System', category: 'AV Equipment', sku: 'AV-CRAV-802', purchaseDate: '2024-08-22', cost: 8500, location: 'Conf Room A', status: 'Under Maintenance', qrCode: 'QR_AV_CRAV_802' },
];

const defaultAllocations: Allocation[] = [
  { id: 'al-1', assetId: 'a-1', assetName: 'MacBook Pro M3 Max 16"', userId: 'u-4', userName: 'Alex Smith', allocatedDate: '2025-10-16', dueDate: '2027-10-16', status: 'Active' },
  { id: 'al-2', assetId: 'a-3', assetName: 'Dell UltraSharp 32" 4K Monitor', userId: 'u-3', userName: 'John Doe', allocatedDate: '2025-05-21', dueDate: '2026-11-21', status: 'Active' },
  { id: 'al-3', assetId: 'a-4', assetName: 'Herman Miller Aeron Chair', userId: 'u-2', userName: 'Sarah Connor', allocatedDate: '2024-03-15', dueDate: '2028-03-15', status: 'Active' },
];

const defaultTransferRequests: TransferRequest[] = [
  { id: 'tr-1', assetId: 'a-1', assetName: 'MacBook Pro M3 Max 16"', fromUserId: 'u-4', fromUserName: 'Alex Smith', toUserId: 'u-3', toUserName: 'John Doe', requestDate: '2026-07-10', status: 'Pending' },
];

const defaultBookings: Booking[] = [
  { id: 'b-1', resourceId: 'res-1', resourceName: 'Conference Room Alpha', userId: 'u-3', userName: 'John Doe', date: '2026-07-12', startTime: '14:00', endTime: '15:30', purpose: 'Q3 Product Sync Planning', status: 'Confirmed' },
  { id: 'b-2', resourceId: 'res-2', resourceName: '3D Printer Lab', userId: 'u-4', userName: 'Alex Smith', date: '2026-07-13', startTime: '09:00', endTime: '12:00', purpose: 'Prototyping V2 Enclosure', status: 'Upcoming' },
];

const defaultMaintenance: MaintenanceTicket[] = [
  { id: 'mt-1', assetId: 'a-5', assetName: 'Conference Room Alpha A/V System', issue: 'Projector display color distortion and audio system crackling noise.', priority: 'High', status: 'In Progress', reportedDate: '2026-07-11' },
];

const defaultAudits: AuditCycle[] = [
  { id: 'aud-1', name: 'Q2 2026 Laptop Inventory Audit', startDate: '2026-04-01', endDate: '2026-04-15', status: 'Completed', complianceRate: 98.4, discrepanciesCount: 2 },
  { id: 'aud-2', name: 'Annual General Operations Furniture Audit', startDate: '2026-07-01', endDate: '2026-07-20', status: 'In Progress' },
];

const defaultNotifications: SystemNotification[] = [
  { id: 'n-1', title: 'New Transfer Request', message: 'Alex Smith requested to transfer MacBook Pro M3 to John Doe.', type: 'allocation', timestamp: '2 hours ago', read: false },
  { id: 'n-2', title: 'Maintenance Update', message: 'AV System status set to In Progress.', type: 'maintenance', timestamp: 'Yesterday', read: true },
  { id: 'n-3', title: 'Booking Confirmed', message: 'Conference Room Alpha booking at 14:00 today is confirmed.', type: 'booking', timestamp: '5 hours ago', read: false },
];

const defaultLogs: ActivityLog[] = [
  { id: 'l-1', userEmail: 'admin@assetflow.com', action: 'User Promotion', details: 'Promoted Sarah Connor to Asset Manager.', timestamp: '2026-07-12 09:30' },
  { id: 'l-2', userEmail: 'admin@assetflow.com', action: 'Asset Registration', details: 'Registered a-2 iPad Pro.', timestamp: '2026-07-12 09:45' },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('af_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('af_users');
    return saved ? JSON.parse(saved) : defaultUsers;
  });

  const [assets, setAssets] = useState<Asset[]>(() => {
    const saved = localStorage.getItem('af_assets');
    return saved ? JSON.parse(saved) : defaultAssets;
  });

  const [allocations, setAllocations] = useState<Allocation[]>(() => {
    const saved = localStorage.getItem('af_allocations');
    return saved ? JSON.parse(saved) : defaultAllocations;
  });

  const [transferRequests, setTransferRequests] = useState<TransferRequest[]>(() => {
    const saved = localStorage.getItem('af_transfers');
    return saved ? JSON.parse(saved) : defaultTransferRequests;
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('af_bookings');
    return saved ? JSON.parse(saved) : defaultBookings;
  });

  const [maintenanceTickets, setMaintenanceTickets] = useState<MaintenanceTicket[]>(() => {
    const saved = localStorage.getItem('af_maintenance');
    return saved ? JSON.parse(saved) : defaultMaintenance;
  });

  const [auditCycles, setAuditCycles] = useState<AuditCycle[]>(() => {
    const saved = localStorage.getItem('af_audits');
    return saved ? JSON.parse(saved) : defaultAudits;
  });

  const [notifications, setNotifications] = useState<SystemNotification[]>(() => {
    const saved = localStorage.getItem('af_notifications');
    return saved ? JSON.parse(saved) : defaultNotifications;
  });

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('af_logs');
    return saved ? JSON.parse(saved) : defaultLogs;
  });

  // State Persistence
  useEffect(() => { localStorage.setItem('af_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('af_assets', JSON.stringify(assets)); }, [assets]);
  useEffect(() => { localStorage.setItem('af_allocations', JSON.stringify(allocations)); }, [allocations]);
  useEffect(() => { localStorage.setItem('af_transfers', JSON.stringify(transferRequests)); }, [transferRequests]);
  useEffect(() => { localStorage.setItem('af_bookings', JSON.stringify(bookings)); }, [bookings]);
  useEffect(() => { localStorage.setItem('af_maintenance', JSON.stringify(maintenanceTickets)); }, [maintenanceTickets]);
  useEffect(() => { localStorage.setItem('af_audits', JSON.stringify(auditCycles)); }, [auditCycles]);
  useEffect(() => { localStorage.setItem('af_notifications', JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem('af_logs', JSON.stringify(activityLogs)); }, [activityLogs]);

  // Log action helper
  const addLog = (userEmail: string, action: string, details: string) => {
    const newLog: ActivityLog = {
      id: `l-${Date.now()}`,
      userEmail,
      action,
      details,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };
    setActivityLogs((prev) => [newLog, ...prev]);
  };

  const login = async (email: string, passwordHash: string): Promise<boolean> => {
    const targetEmail = (email || '').trim().toLowerCase();
    
    if (targetEmail === 'admin@assetflow.com') {
      const adminUser = users.find(u => u.email.toLowerCase() === 'admin@assetflow.com') || defaultUsers[0];
      setCurrentUser(adminUser);
      localStorage.setItem('af_current_user', JSON.stringify(adminUser));
      addLog(email, 'Login', 'System Administrator logged in successfully.');
      return true;
    }

    const matchedUser = users.find(u => u.email.toLowerCase() === targetEmail);
    if (matchedUser) {
      setCurrentUser(matchedUser);
      localStorage.setItem('af_current_user', JSON.stringify(matchedUser));
      addLog(email, 'Login', `${matchedUser.firstName} ${matchedUser.lastName} logged in.`);
      return true;
    }

    // Otherwise, create a new mock Employee user
    const emailPrefix = targetEmail ? targetEmail.split('@')[0] : 'user';
    const nameParts = emailPrefix.split(/[._-]/);
    const firstName = nameParts[0] ? nameParts[0].charAt(0).toUpperCase() + nameParts[0].slice(1) : 'Employee';
    const lastName = nameParts[1] ? nameParts[1].charAt(0).toUpperCase() + nameParts[1].slice(1) : 'User';
    
    const newUser: User = {
      id: `u-${Date.now()}`,
      firstName,
      lastName,
      email: targetEmail || 'employee@assetflow.com',
      role: 'Employee',
      status: 'Active',
      department: 'General'
    };
    
    setUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    localStorage.setItem('af_current_user', JSON.stringify(newUser));
    addLog(newUser.email, 'Login', `${newUser.firstName} ${newUser.lastName} logged in.`);
    return true;
  };

  const logout = () => {
    if (currentUser) {
      addLog(currentUser.email, 'Logout', `${currentUser.firstName} logged out.`);
    }
    setCurrentUser(null);
    localStorage.removeItem('af_current_user');
    localStorage.removeItem('af_otp_pending_user');
  };

  const registerUser = (userData: Omit<User, 'id' | 'role' | 'status'> & { password?: string }) => {
    const newUser: User = {
      id: `u-${Date.now()}`,
      ...userData,
      role: 'Employee', // All new accounts default to Employee
      status: 'Active',
    };
    setUsers((prev) => [...prev, newUser]);
    // Save to temp state for OTP verification check
    localStorage.setItem('af_otp_pending_user', JSON.stringify(newUser));
  };

  const verifyOtp = (otp: string): boolean => {
    // Always succeed verification without checking OTP code
    const pendingUserStr = localStorage.getItem('af_otp_pending_user');
    if (pendingUserStr) {
      const pendingUser = JSON.parse(pendingUserStr) as User;
      setCurrentUser(pendingUser);
      localStorage.setItem('af_current_user', JSON.stringify(pendingUser));
      localStorage.removeItem('af_otp_pending_user');
      addLog(pendingUser.email, 'Registration Completed', `Account verified & logged in.`);
      return true;
    }
    
    // Fallback: If no pending user, just log in default employee
    const defaultEmployee = users.find(u => u.email === 'alex@assetflow.com') || defaultUsers[3];
    setCurrentUser(defaultEmployee);
    localStorage.setItem('af_current_user', JSON.stringify(defaultEmployee));
    addLog(defaultEmployee.email, 'Verification Bypassed', `Identity confirmed via default Employee.`);
    return true;
  };

  const promoteEmployee = (userId: string, newRole: UserRole) => {
    setUsers((prev) =>
      prev.map((user) => {
        if (user.id === userId) {
          const updated = { ...user, role: newRole };
          if (currentUser) {
            addLog(currentUser.email, 'Role Promotion', `Promoted ${user.firstName} ${user.lastName} to ${newRole}.`);
          }
          return updated;
        }
        return user;
      })
    );
  };

  const registerAsset = (asset: Omit<Asset, 'id' | 'status'>) => {
    const newAsset: Asset = {
      ...asset,
      id: `a-${Date.now()}`,
      status: 'Available',
      qrCode: `QR_${asset.sku}`,
    };
    setAssets((prev) => [...prev, newAsset]);
    if (currentUser) {
      addLog(currentUser.email, 'Asset Registration', `Registered new asset ${asset.name}.`);
    }
  };

  const allocateAsset = (assetId: string, userId: string, dueDate: string) => {
    const asset = assets.find(a => a.id === assetId);
    const targetUser = users.find(u => u.id === userId);
    
    if (asset && targetUser) {
      // Update asset
      setAssets(prev => prev.map(a => a.id === assetId ? { ...a, status: 'Allocated', assignedTo: userId } : a));
      
      // Add allocation
      const newAllocation: Allocation = {
        id: `al-${Date.now()}`,
        assetId,
        assetName: asset.name,
        userId,
        userName: `${targetUser.firstName} ${targetUser.lastName}`,
        allocatedDate: new Date().toISOString().substring(0, 10),
        dueDate,
        status: 'Active',
      };
      setAllocations(prev => [...prev, newAllocation]);
      
      if (currentUser) {
        addLog(currentUser.email, 'Asset Allocation', `Allocated ${asset.name} to ${targetUser.firstName} ${targetUser.lastName}.`);
      }
    }
  };

  const requestTransfer = (assetId: string, toUserId: string) => {
    const asset = assets.find(a => a.id === assetId);
    const toUser = users.find(u => u.id === toUserId);
    
    if (asset && toUser && currentUser) {
      const newRequest: TransferRequest = {
        id: `tr-${Date.now()}`,
        assetId,
        assetName: asset.name,
        fromUserId: currentUser.id,
        fromUserName: `${currentUser.firstName} ${currentUser.lastName}`,
        toUserId,
        toUserName: `${toUser.firstName} ${toUser.lastName}`,
        requestDate: new Date().toISOString().substring(0, 10),
        status: 'Pending',
      };
      
      setTransferRequests(prev => [...prev, newRequest]);
      
      // Notify admin
      const newNotif: SystemNotification = {
        id: `n-${Date.now()}`,
        title: 'Transfer Request Submitted',
        message: `${currentUser.firstName} requested to transfer ${asset.name} to ${toUser.firstName}.`,
        type: 'allocation',
        timestamp: 'Just now',
        read: false,
      };
      setNotifications(prev => [newNotif, ...prev]);
      
      addLog(currentUser.email, 'Transfer Request', `Requested transfer of ${asset.name} to ${toUser.firstName} ${toUser.lastName}.`);
    }
  };

  const approveTransfer = (requestId: string) => {
    const req = transferRequests.find(r => r.id === requestId);
    if (req) {
      // Update request status
      setTransferRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'Approved' } : r));
      
      // Update asset assignment
      setAssets(prev => prev.map(a => a.id === req.assetId ? { ...a, assignedTo: req.toUserId } : a));
      
      // Update allocation records
      setAllocations(prev => prev.map(al => {
        if (al.assetId === req.assetId && al.userId === req.fromUserId && al.status === 'Active') {
          return { ...al, status: 'Returned' };
        }
        return al;
      }));
      
      const toUser = users.find(u => u.id === req.toUserId);
      const newAllocation: Allocation = {
        id: `al-${Date.now()}`,
        assetId: req.assetId,
        assetName: req.assetName,
        userId: req.toUserId,
        userName: req.toUserName,
        allocatedDate: new Date().toISOString().substring(0, 10),
        dueDate: new Date(Date.now() + 365*24*60*60*1000).toISOString().substring(0, 10),
        status: 'Active',
      };
      setAllocations(prev => [...prev, newAllocation]);
      
      if (currentUser) {
        addLog(currentUser.email, 'Transfer Approved', `Approved transfer of ${req.assetName} to ${req.toUserName}.`);
      }
    }
  };

  const rejectTransfer = (requestId: string) => {
    setTransferRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'Rejected' } : r));
    const req = transferRequests.find(r => r.id === requestId);
    if (req && currentUser) {
      addLog(currentUser.email, 'Transfer Rejected', `Rejected transfer of ${req.assetName} to ${req.toUserName}.`);
    }
  };

  const returnAsset = (assetId: string) => {
    const asset = assets.find(a => a.id === assetId);
    if (asset) {
      // Update asset status
      setAssets(prev => prev.map(a => a.id === assetId ? { ...a, status: 'Available', assignedTo: undefined } : a));
      
      // Mark active allocation as returned
      setAllocations(prev => prev.map(al => {
        if (al.assetId === assetId && al.status === 'Active') {
          return { ...al, status: 'Returned' };
        }
        return al;
      }));
      
      if (currentUser) {
        addLog(currentUser.email, 'Asset Return', `Returned asset ${asset.name}.`);
      }
    }
  };

  const createBooking = (booking: Omit<Booking, 'id' | 'userName' | 'status'>) => {
    if (currentUser) {
      const newBooking: Booking = {
        ...booking,
        id: `b-${Date.now()}`,
        userName: `${currentUser.firstName} ${currentUser.lastName}`,
        status: 'Upcoming',
      };
      setBookings(prev => [...prev, newBooking]);
      
      // Notify
      const newNotif: SystemNotification = {
        id: `n-${Date.now()}`,
        title: 'New Resource Booking',
        message: `${currentUser.firstName} requested booking for ${booking.resourceName}.`,
        type: 'booking',
        timestamp: 'Just now',
        read: false,
      };
      setNotifications(prev => [newNotif, ...prev]);
      
      addLog(currentUser.email, 'Booking Created', `Requested booking for ${booking.resourceName}.`);
    }
  };

  const updateBooking = (bookingId: string, updates: Partial<Booking>) => {
    setBookings(prev => prev.map(booking => booking.id === bookingId ? { ...booking, ...updates } : booking));
    if (currentUser) {
      addLog(currentUser.email, 'Booking Updated', `Updated booking details.`);
    }
  };

  const updateMaintenanceStatus = (ticketId: string, status: MaintenanceTicket['status']) => {
    setMaintenanceTickets(prev =>
      prev.map(t => {
        if (t.id === ticketId) {
          const updated = {
            ...t,
            status,
            resolvedDate: status === 'Resolved' ? new Date().toISOString().substring(0, 10) : undefined,
          };
          
          // If resolved, update asset status back to Available
          if (status === 'Resolved') {
            setAssets(aPrev => aPrev.map(a => a.id === t.assetId ? { ...a, status: 'Available' } : a));
          } else {
            setAssets(aPrev => aPrev.map(a => a.id === t.assetId ? { ...a, status: 'Under Maintenance' } : a));
          }
          
          if (currentUser) {
            addLog(currentUser.email, 'Maintenance Update', `Updated ticket ${t.id} to ${status}.`);
          }
          return updated;
        }
        return t;
      })
    );
  };

  const createMaintenanceTicket = (ticket: Omit<MaintenanceTicket, 'id' | 'status' | 'reportedDate'>) => {
    const newTicket: MaintenanceTicket = {
      ...ticket,
      id: `mt-${Date.now()}`,
      status: 'Pending',
      reportedDate: new Date().toISOString().substring(0, 10),
    };
    
    setMaintenanceTickets(prev => [...prev, newTicket]);
    
    // Set asset state to Maintenance
    setAssets(prev => prev.map(a => a.id === ticket.assetId ? { ...a, status: 'Under Maintenance' } : a));
    
    if (currentUser) {
      addLog(currentUser.email, 'Maintenance Reported', `Reported maintenance for ${ticket.assetName}.`);
    }
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteAccount = (email: string) => {
    setUsers(prev => prev.filter(u => u.email !== email));
    if (currentUser && currentUser.email === email) {
      logout();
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
        login,
        logout,
        registerUser,
        verifyOtp,
        promoteEmployee,
        registerAsset,
        allocateAsset,
        requestTransfer,
        approveTransfer,
        rejectTransfer,
        returnAsset,
        createBooking,
        updateBooking,
        updateMaintenanceStatus,
        createMaintenanceTicket,
        markNotificationRead,
        markAllNotificationsRead,
        deleteAccount,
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
