import React, { useState } from 'react';
import { useApp, User, Asset, Allocation, TransferRequest, AssetRequest, ReturnRequest, Booking } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Alert } from '../../components/common/Alert';
import { BarChart, LineChart, DonutChart } from '../../components/common/VisualPlaceholders';
import { useNavigate } from 'react-router-dom';
import {
  Laptop,
  CheckSquare,
  Wrench,
  Clock,
  ArrowRightLeft,
  CalendarDays,
  PlusCircle,
  Building,
  Users,
  ShieldAlert,
  ShieldCheck,
  Check,
  X,
  Send,
  Calendar,
  AlertTriangle,
  FolderPlus,
  Play
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const {
    assets,
    allocations,
    bookings,
    maintenanceTickets,
    transferRequests,
    activityLogs,
    categories,
    departments,
    notifications,
    currentUser,
    users,
    assetRequests,
    returnRequests,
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
    requestTransfer,
    createBooking,
    createMaintenanceTicket,
    auditCycles
  } = useApp();
  const navigate = useNavigate();

  // Modal forms state
  const [activeModal, setActiveModal] = useState<'transfer' | 'return' | 'repair' | null>(null);
  const [selectedAlloc, setSelectedAlloc] = useState<Allocation | null>(null);
  
  // Form Values
  const [transferTargetId, setTransferTargetId] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const [returnNotes, setReturnNotes] = useState('');
  const [repairIssue, setRepairIssue] = useState('');
  const [repairPriority, setRepairPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');

  // Simple Inline Request Asset form state
  const [reqAssetId, setReqAssetId] = useState('');
  const [reqReason, setReqReason] = useState('');

  if (!currentUser) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Loading user workspace...</div>;
  }

  // Common date formatter
  const todayStr = new Date().toISOString().split('T')[0];

  // =========================================================================
  // 1. ADMINISTRATOR DASHBOARD
  // =========================================================================
  const renderAdminDashboard = () => {
    const totalAssets = assets.length;
    const availableCount = assets.filter((a) => a.status === 'Available').length;
    const allocatedCount = assets.filter((a) => a.status === 'Allocated').length;
    const deptCount = departments.length;
    const employeeCount = users.filter((u) => u.role === 'Employee').length;
    const assetManagerCount = users.filter((u) => u.role === 'Asset Manager').length;
    const deptHeadCount = users.filter((u) => u.role === 'Department Head').length;
    const maintenanceToday = maintenanceTickets.filter((t) => t.status !== 'Resolved').length;
    
    const pendingApprovalsCount = 
      assetRequests.filter(r => r.status === 'Pending DH' || r.status === 'Pending AM').length + 
      transferRequests.filter(r => r.status === 'Pending').length +
      returnRequests.filter(r => r.status === 'Pending AM').length;

    const activeAuditCount = auditCycles.filter((c) => c.status === 'In Progress').length;
    const upcomingReturnsCount = allocations.filter((al) => al.status === 'Active').length;
    const resourceBookingsCount = bookings.filter((b) => b.status === 'Confirmed').length;

    // Charts calculation
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const curYear = new Date().getFullYear();
    const lineChartData = months.map((m, idx) => {
      const count = bookings.filter(b => {
        const d = new Date(b.date);
        return d.getMonth() === idx && d.getFullYear() === curYear;
      }).length;
      return { label: m, value: count };
    });

    const barChartData = categories.map(cat => ({
      label: cat.name,
      value: assets.filter(a => a.category === cat.name).length
    })).filter(d => d.value > 0);
    const finalBarData = barChartData.length > 0 ? barChartData : [{ label: 'Empty', value: 0 }];

    const colors = ['var(--primary)', 'var(--info)', 'var(--success)', 'var(--warning)', '#f43f5e', '#ec4899', '#3b82f6'];
    const donutChartData = departments.map((d, idx) => ({
      label: d.name,
      value: d.staffCount || 1,
      color: colors[idx % colors.length]
    }));
    const finalDonutData = donutChartData.length > 0 ? donutChartData : [{ label: 'None', value: 1, color: 'var(--text-muted)' }];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {/* Banner */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Administrator Operations Control</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Global ERP statistics, corporate department controls, audit logs, and directory maps.</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Button variant="secondary" onClick={() => navigate('/dashboard/reports')}>
              Reports
            </Button>
            <Button variant="primary" onClick={() => navigate('/dashboard/org-setup')}>
              Manage Employees
            </Button>
          </div>
        </div>

        {/* 12-KPI Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          <Card title={String(totalAssets)} subtitle="Total Assets" />
          <Card title={String(availableCount)} subtitle="Available Assets" />
          <Card title={String(allocatedCount)} subtitle="Allocated Assets" />
          <Card title={String(deptCount)} subtitle="Departments" />
          <Card title={String(employeeCount)} subtitle="Employees" />
          <Card title={String(assetManagerCount)} subtitle="Asset Managers" />
          <Card title={String(deptHeadCount)} subtitle="Department Heads" />
          <Card title={String(maintenanceToday)} subtitle="Maintenance Today" />
          <Card title={String(pendingApprovalsCount)} subtitle="Pending Approvals" />
          <Card title={String(activeAuditCount)} subtitle="Active Audit Cycles" />
          <Card title={String(upcomingReturnsCount)} subtitle="Upcoming Returns" />
          <Card title={String(resourceBookingsCount)} subtitle="Resource Bookings" />
        </div>

        {/* Organization Notifications and Activity Feed */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <Card title="Corporate Resource Usage" subtitle="Annual bookings tracker">
              <LineChart data={lineChartData} />
            </Card>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <Card title="Asset Category Split">
                <BarChart data={finalBarData} />
              </Card>
              <Card title="Staff Division Distribution">
                <DonutChart data={finalDonutData} />
              </Card>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <Card title="Quick Setup Control">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <Button variant="secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => navigate('/dashboard/org-setup')}>
                  <Building size={16} />
                  <span>Create Department</span>
                </Button>
                <Button variant="secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => navigate('/dashboard/org-setup')}>
                  <FolderPlus size={16} />
                  <span>Create Category</span>
                </Button>
                <Button variant="secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => navigate('/dashboard/audit')}>
                  <CheckSquare size={16} />
                  <span>Create Audit Cycle</span>
                </Button>
              </div>
            </Card>

            <Card title="Global Security Activity Log">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '320px', overflowY: 'auto' }}>
                {activityLogs.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No audit events logged yet.</p>
                ) : (
                  activityLogs.slice(0, 8).map((log) => (
                    <div key={log.id} style={{ display: 'flex', flexDirection: 'column', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600 }}>{log.action}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{log.timestamp}</span>
                      </div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{log.details}</p>
                      <span style={{ fontSize: '0.7rem', color: 'var(--primary)' }}>{log.userEmail}</span>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  // =========================================================================
  // 2. ASSET MANAGER DASHBOARD
  // =========================================================================
  const renderAssetManagerDashboard = () => {
    const assetsWaiting = assets.filter(a => a.status === 'Available').length;
    const pendingTransfersCount = transferRequests.filter(tr => tr.status === 'Pending' && tr.dhApproved).length;
    const pendingReturnsCount = returnRequests.filter(rr => rr.status === 'Pending AM').length;
    const pendingMaintenanceCount = maintenanceTickets.filter(t => t.status === 'Pending').length;
    const assetsMaint = assets.filter(a => a.status === 'Under Maintenance').length;
    
    const registeredToday = assets.filter(a => a.purchaseDate === todayStr).length;
    const activeAllocCount = allocations.filter(al => al.status === 'Active').length;

    // Filter lists
    const pendingReturnsList = returnRequests.filter(rr => rr.status === 'Pending AM');
    const pendingTransfersList = transferRequests.filter(tr => tr.status === 'Pending' && tr.dhApproved);
    const pendingMaintList = maintenanceTickets.filter(t => t.status === 'Pending');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Asset Management Center</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Review inventory allocations, handle returns, process incoming approvals, and assign maintenance tickets.</p>
          </div>
          <div>
            <Button variant="primary" leftIcon={<PlusCircle size={16} />} onClick={() => navigate('/dashboard/assets/register')}>
              Register New Asset
            </Button>
          </div>
        </div>

        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          <Card title={String(assetsWaiting)} subtitle="Assets Waiting Allocation" />
          <Card title={String(pendingTransfersCount)} subtitle="Pending Transfer Requests" />
          <Card title={String(pendingReturnsCount)} subtitle="Pending Return Requests" />
          <Card title={String(pendingMaintenanceCount)} subtitle="Pending Maintenance Requests" />
          <Card title={String(assetsMaint)} subtitle="Assets Under Maintenance" />
          <Card title={String(registeredToday)} subtitle="Assets Registered Today" />
          <Card title={String(activeAllocCount)} subtitle="Active Handovers" />
          <Card title={String(registeredToday)} subtitle="Today's Registrations" />
        </div>

        {/* Workflow Approval Panel */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          
          {/* Returns awaiting inspection */}
          <Card title="Returns Waiting Inspection" subtitle="Employee asset check-in reviews">
            {pendingReturnsList.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '16px 0' }}>No returns waiting inspection.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {pendingReturnsList.map((req) => (
                  <div key={req.id} style={{ border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '12px', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{req.assetName} ({req.sku})</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{req.createdAt}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>User: {req.userName} ({req.userEmail})</p>
                    {req.conditionNotes && <p style={{ fontSize: '0.75rem', color: 'var(--warning)', marginTop: '4px', fontStyle: 'italic' }}>Notes: "{req.conditionNotes}"</p>}
                    
                    <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                      <Button size="sm" variant="primary" leftIcon={<Check size={14} />} onClick={() => approveReturnAM(req.id)}>Approve Return</Button>
                      <Button size="sm" variant="danger" leftIcon={<X size={14} />} onClick={() => rejectReturnAM(req.id)}>Decline</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Transfers Awaiting Final AM Approval */}
          <Card title="Pending Transfer Requests" subtitle="Transfers already cleared by Department Head">
            {pendingTransfersList.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '16px 0' }}>No pending transfers cleared by DH.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {pendingTransfersList.map((tr) => (
                  <div key={tr.id} style={{ border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '12px', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{tr.assetName}</span>
                      <span title="DH Approved"><ShieldCheck size={16} style={{ color: 'var(--success)' }} /></span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Transfer from <strong>{tr.fromUserName}</strong> to <strong>{tr.toUserName}</strong>
                    </p>
                    {tr.reason && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>Reason: {tr.reason}</p>}
                    
                    <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                      <Button size="sm" variant="primary" leftIcon={<Check size={14} />} onClick={() => approveTransferAM(tr.id)}>Complete Transfer</Button>
                      <Button size="sm" variant="danger" leftIcon={<X size={14} />} onClick={() => rejectTransferRequest(tr.id)}>Reject</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

        </div>

        {/* Maintenance pending actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          <Card title="Pending Maintenance Requests" subtitle="Diagnostic defect tickets awaiting triage">
            {pendingMaintList.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '16px 0' }}>No tickets pending approval.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {pendingMaintList.map((ticket) => (
                  <div key={ticket.id} style={{ border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '12px', background: 'rgba(255,255,255,0.01)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{ticket.assetName}</span>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Issue: {ticket.issue}</p>
                      <span style={{ fontSize: '0.75rem', color: 'var(--warning)', fontWeight: 600 }}>Priority: {ticket.priority}</span>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => navigate('/dashboard/maintenance')}>Inspect Ticket</Button>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Quick Links">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Button variant="secondary" onClick={() => navigate('/dashboard/assets')}>Inventory Directory</Button>
              <Button variant="secondary" onClick={() => navigate('/dashboard/allocations')}>Allocations Directory</Button>
              <Button variant="secondary" onClick={() => navigate('/dashboard/maintenance')}>Maintenance Scheduler</Button>
            </div>
          </Card>
        </div>
      </div>
    );
  };

  // =========================================================================
  // 3. DEPARTMENT HEAD DASHBOARD
  // =========================================================================
  const renderDepartmentHeadDashboard = () => {
    const myDeptId = currentUser.departmentId;

    const deptEmployees = users.filter((u) => u.departmentId === myDeptId);
    const deptEmployeesIds = deptEmployees.map(u => u.id);

    const deptAssetsAlloc = allocations.filter(
      (al) => al.status === 'Active' && deptEmployeesIds.includes(al.userId)
    );

    const localAssetReqs = assetRequests.filter(
      (req) => req.status === 'Pending DH' && deptEmployeesIds.includes(req.userId)
    );

    const localTransferReqs = transferRequests.filter(
      (tr) => tr.status === 'Pending' && !tr.dhApproved && deptEmployeesIds.includes(tr.fromUserId)
    );

    const localBookings = bookings.filter(
      (b) => b.status === 'Confirmed' && deptEmployeesIds.includes(b.userId)
    );

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Department Control Panel</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Manage division holdings, confirm employee asset acquisitions, and review transfer requests.</p>
          </div>
          <div>
            <Button variant="primary" onClick={() => navigate('/dashboard/bookings')}>
              Book Shared Resource
            </Button>
          </div>
        </div>

        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
          <Card title={String(deptAssetsAlloc.length)} subtitle="Assets Allocated To My Dept" />
          <Card title={String(deptEmployees.length)} subtitle="Employees In My Department" />
          <Card title={String(localAssetReqs.length)} subtitle="Pending Asset Requests" />
          <Card title={String(localTransferReqs.length)} subtitle="Pending Transfer Approvals" />
          <Card title={String(localBookings.length)} subtitle="Department Bookings" />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          
          {/* Pending Asset Requests */}
          <Card title="Pending Asset Requests" subtitle="Verify and approve allocation requests from your department employees">
            {localAssetReqs.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '16px 0' }}>No pending asset requests in department.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {localAssetReqs.map((req) => (
                  <div key={req.id} style={{ border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '12px', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600 }}>{req.assetName}</span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{req.createdAt}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Employee: <strong>{req.userName}</strong></p>
                    {req.reason && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Reason: "{req.reason}"</p>}
                    
                    <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                      <Button size="sm" variant="primary" leftIcon={<Check size={14} />} onClick={() => approveAssetRequestDH(req.id)}>Approve Request</Button>
                      <Button size="sm" variant="danger" leftIcon={<X size={14} />} onClick={() => rejectAssetRequest(req.id)}>Decline</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Pending Transfer Approvals */}
          <Card title="Pending Transfer Approvals" subtitle="Verify and clear equipment transfers out of department custody">
            {localTransferReqs.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '16px 0' }}>No pending transfers in department.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {localTransferReqs.map((tr) => (
                  <div key={tr.id} style={{ border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '12px', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600 }}>{tr.assetName} ({tr.sku})</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Transfer from <strong>{tr.fromUserName}</strong> to target user <strong>{tr.toUserName}</strong>
                    </p>
                    {tr.reason && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Reason: "{tr.reason}"</p>}
                    
                    <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                      <Button size="sm" variant="primary" leftIcon={<Check size={14} />} onClick={() => approveTransferDH(tr.id)}>Clear Transfer</Button>
                      <Button size="sm" variant="danger" leftIcon={<X size={14} />} onClick={() => rejectTransferRequest(tr.id)}>Reject</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

        </div>

        {/* Bookings & Reports */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          <Card title="Department Resource Bookings" subtitle="Schedules filed by your department employees">
            {localBookings.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '16px 0' }}>No current bookings scheduled.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {localBookings.map((b) => (
                  <div key={b.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{b.resourceName}</span>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Booked by: {b.userName} | Purpose: {b.purpose}</p>
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--info)' }}>{b.date} ({b.startTime} - {b.endTime})</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Quick Actions">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Button variant="secondary" onClick={() => navigate('/dashboard/reports')}>Department Report</Button>
            </div>
          </Card>
        </div>
      </div>
    );
  };

  // =========================================================================
  // 4. EMPLOYEE DASHBOARD
  // =========================================================================
  const renderEmployeeDashboard = () => {
    const myHoldings = allocations.filter(al => al.status === 'Active' && al.userId === currentUser.id);
    const availableAssets = assets.filter(a => a.status === 'Available');

    const myAssetReqs = assetRequests.filter(ar => ar.userId === currentUser.id);
    const myReturnReqs = returnRequests.filter(rr => rr.userId === currentUser.id);
    const myMaintReqs = maintenanceTickets.filter(t => t.reportedBy === currentUser.id);
    const myTransfers = transferRequests.filter(tr => tr.fromUserId === currentUser.id || tr.requestedBy === currentUser.id);
    const myBookings = bookings.filter(b => b.userId === currentUser.id && b.status === 'Confirmed');

    const triggerTransfer = (alloc: Allocation) => {
      setSelectedAlloc(alloc);
      setActiveModal('transfer');
      setTransferTargetId('');
      setTransferReason('');
    };

    const triggerReturn = (alloc: Allocation) => {
      setSelectedAlloc(alloc);
      setActiveModal('return');
      setReturnNotes('');
    };

    const triggerRepair = (alloc: Allocation) => {
      setSelectedAlloc(alloc);
      setActiveModal('repair');
      setRepairIssue('');
      setRepairPriority('Medium');
    };

    const handleEmployeeTransferSubmit = async () => {
      if (!selectedAlloc || !transferTargetId) return;
      await requestTransfer(selectedAlloc.assetId, transferTargetId, transferReason);
      setActiveModal(null);
      setSelectedAlloc(null);
      alert('Transfer request filed successfully. Pending Department Head verification.');
    };

    const handleEmployeeReturnSubmit = async () => {
      if (!selectedAlloc) return;
      await requestReturn(selectedAlloc.id, returnNotes);
      setActiveModal(null);
      setSelectedAlloc(null);
      alert('Return check-in filed. Please handover the equipment to the Asset Manager for physical verification.');
    };

    const handleEmployeeRepairSubmit = async () => {
      if (!selectedAlloc || !repairIssue) return;
      await createMaintenanceTicket({
        assetId: selectedAlloc.assetId,
        assetName: selectedAlloc.assetName,
        issue: repairIssue,
        priority: repairPriority
      });
      setActiveModal(null);
      setSelectedAlloc(null);
      alert('Maintenance repair request filed.');
    };

    const handleAssetAllocationRequest = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!reqAssetId) return;
      await requestAsset(reqAssetId, reqReason);
      setReqAssetId('');
      setReqReason('');
      alert('Request submitted. Pending Department Head review.');
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Employee Portal</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Overview of your assigned hardware custody, open bookings, and equipment return processes.</p>
          </div>
          <div>
            <Button variant="primary" onClick={() => navigate('/dashboard/bookings')}>
              Book Shared Resource
            </Button>
          </div>
        </div>

        {/* KPI Panel */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
          <Card title={String(myHoldings.length)} subtitle="Current Holdings" />
          <Card title={String(myAssetReqs.filter(r => r.status !== 'Approved' && r.status !== 'Rejected').length)} subtitle="Pending Asset Requests" />
          <Card title={String(myReturnReqs.filter(r => r.status !== 'Approved' && r.status !== 'Rejected').length)} subtitle="Pending Return Requests" />
          <Card title={String(myMaintReqs.filter(t => t.status !== 'Resolved').length)} subtitle="Active Repairs" />
          <Card title={String(myBookings.length)} subtitle="My Scheduled Bookings" />
        </div>

        {/* Main Content Holdings */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Current Holdings Table */}
            <Card title="My Assigned Custody Holdings" subtitle="Equipment checked out under your user account profile">
              {myHoldings.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '16px 0' }}>No assigned assets.</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', textAlign: 'left' }}>
                        <th style={{ padding: '10px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Asset Name</th>
                        <th style={{ padding: '10px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Assigned Date</th>
                        <th style={{ padding: '10px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Expected Return</th>
                        <th style={{ padding: '10px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myHoldings.map((alloc) => (
                        <tr key={alloc.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                          <td style={{ padding: '10px', fontSize: '0.85rem', fontWeight: 600 }}>{alloc.assetName}</td>
                          <td style={{ padding: '10px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{alloc.allocatedDate}</td>
                          <td style={{ padding: '10px', fontSize: '0.8rem', color: 'var(--warning)' }}>{alloc.dueDate || 'N/A'}</td>
                          <td style={{ padding: '10px' }}>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <Button size="sm" variant="secondary" onClick={() => triggerTransfer(alloc)}>Transfer</Button>
                              <Button size="sm" variant="secondary" onClick={() => triggerReturn(alloc)}>Return</Button>
                              <Button size="sm" variant="secondary" onClick={() => triggerRepair(alloc)}>Repair</Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            {/* Pending Workflow Requests list */}
            <Card title="My Active Request Logs" subtitle="Status of your pending acquisitions, transfers, returns, and repairs">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                
                {/* Asset requests */}
                {myAssetReqs.length > 0 && (
                  <div>
                    <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Asset Requests</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {myAssetReqs.map(ar => (
                        <div key={ar.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '6px 10px', borderRadius: '4px', background: 'rgba(255,255,255,0.02)' }}>
                          <span>{ar.assetName}</span>
                          <span style={{ fontWeight: 600, color: ar.status === 'Approved' ? 'var(--success)' : ar.status === 'Rejected' ? 'var(--danger)' : 'var(--warning)' }}>{ar.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Return requests */}
                {myReturnReqs.length > 0 && (
                  <div>
                    <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Return Requests</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {myReturnReqs.map(rr => (
                        <div key={rr.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '6px 10px', borderRadius: '4px', background: 'rgba(255,255,255,0.02)' }}>
                          <span>{rr.assetName}</span>
                          <span style={{ fontWeight: 600, color: rr.status === 'Approved' ? 'var(--success)' : rr.status === 'Rejected' ? 'var(--danger)' : 'var(--warning)' }}>{rr.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Transfer requests */}
                {myTransfers.length > 0 && (
                  <div>
                    <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Equipment Transfers</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {myTransfers.map(tr => (
                        <div key={tr.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '6px 10px', borderRadius: '4px', background: 'rgba(255,255,255,0.02)' }}>
                          <span>{tr.assetName} (To target user)</span>
                          <span style={{ fontWeight: 600, color: tr.status === 'Approved' ? 'var(--success)' : tr.status === 'Rejected' ? 'var(--danger)' : 'var(--warning)' }}>{tr.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {myAssetReqs.length === 0 && myReturnReqs.length === 0 && myTransfers.length === 0 && (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No pending approvals.</p>
                )}

              </div>
            </Card>

          </div>

          {/* Quick actions panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Request Asset form */}
            <Card title="Request New Asset">
              <form onSubmit={handleAssetAllocationRequest} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="req-asset-select">Select Asset</label>
                  <select
                    id="req-asset-select"
                    value={reqAssetId}
                    onChange={(e) => setReqAssetId(e.target.value)}
                    className="form-input"
                    style={{ background: 'var(--sidebar-bg)' }}
                    required
                  >
                    <option value="">Choose available...</option>
                    {availableAssets.map(a => (
                      <option key={a.id} value={a.id}>{a.name} ({a.sku})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="req-reason-input">Reason for Request</label>
                  <textarea
                    id="req-reason-input"
                    value={reqReason}
                    onChange={(e) => setReqReason(e.target.value)}
                    className="form-input"
                    style={{ background: 'var(--sidebar-bg)', minHeight: '60px' }}
                    placeholder="Enter business purpose..."
                  />
                </div>
                <Button type="submit" variant="primary" style={{ width: '100%' }} disabled={!reqAssetId}>
                  Submit Asset Request
                </Button>
              </form>
            </Card>

            {/* Upcoming resource bookings */}
            <Card title="My Upcoming Bookings">
              {myBookings.length === 0 ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No bookings.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {myBookings.map((b) => (
                    <div key={b.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '6px', fontSize: '0.8rem' }}>
                      <span style={{ fontWeight: 600 }}>{b.resourceName}</span>
                      <p style={{ color: 'var(--text-secondary)', marginTop: '2px' }}>{b.date} ({b.startTime} - {b.endTime})</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

          </div>

        </div>

        {/* Transfer modal */}
        <Modal
          isOpen={activeModal === 'transfer'}
          onClose={() => setActiveModal(null)}
          title="Request Asset Transfer"
          footer={
            <>
              <Button variant="secondary" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button variant="primary" onClick={handleEmployeeTransferSubmit} disabled={!transferTargetId}>Initiate Transfer</Button>
            </>
          }
        >
          {selectedAlloc && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <p style={{ fontSize: '0.9rem' }}>Initiating transfer for asset: <strong>{selectedAlloc.assetName}</strong></p>
              
              <div className="form-group">
                <label className="form-label" htmlFor="transfer-user-select">Select Recipient Employee</label>
                <select
                  id="transfer-user-select"
                  value={transferTargetId}
                  onChange={(e) => setTransferTargetId(e.target.value)}
                  className="form-input"
                  style={{ background: 'var(--sidebar-bg)' }}
                  required
                >
                  <option value="">Choose recipient...</option>
                  {users.filter(u => u.id !== currentUser.id).map(u => (
                    <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.email})</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="transfer-reason">Reason for Transfer</label>
                <textarea
                  id="transfer-reason"
                  value={transferReason}
                  onChange={(e) => setTransferReason(e.target.value)}
                  className="form-input"
                  style={{ background: 'var(--sidebar-bg)', minHeight: '80px' }}
                  placeholder="E.g. team shift, project reallocation..."
                />
              </div>
            </div>
          )}
        </Modal>

        {/* Return modal */}
        <Modal
          isOpen={activeModal === 'return'}
          onClose={() => setActiveModal(null)}
          title="Return Asset to Inventory"
          footer={
            <>
              <Button variant="secondary" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button variant="primary" onClick={handleEmployeeReturnSubmit}>File Return Request</Button>
            </>
          }
        >
          {selectedAlloc && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <Alert variant="warning">
                Please note: Handover of <strong>{selectedAlloc.assetName}</strong> requires physical inspection by the Asset Manager.
              </Alert>
              
              <div className="form-group">
                <label className="form-label" htmlFor="return-notes">Equipment Condition Notes</label>
                <textarea
                  id="return-notes"
                  value={returnNotes}
                  onChange={(e) => setReturnNotes(e.target.value)}
                  className="form-input"
                  style={{ background: 'var(--sidebar-bg)', minHeight: '80px' }}
                  placeholder="Specify scratches, damage status, or minor defect details..."
                />
              </div>
            </div>
          )}
        </Modal>

        {/* Maintenance modal */}
        <Modal
          isOpen={activeModal === 'repair'}
          onClose={() => setActiveModal(null)}
          title="Raise Maintenance / Repair Request"
          footer={
            <>
              <Button variant="secondary" onClick={() => setActiveModal(null)}>Cancel</Button>
              <Button variant="primary" onClick={handleEmployeeRepairSubmit} disabled={!repairIssue}>File Ticket</Button>
            </>
          }
        >
          {selectedAlloc && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <p style={{ fontSize: '0.9rem' }}>Reporting issue for: <strong>{selectedAlloc.assetName}</strong></p>
              
              <div className="form-group">
                <label className="form-label" htmlFor="repair-issue">Issue Description</label>
                <textarea
                  id="repair-issue"
                  value={repairIssue}
                  onChange={(e) => setRepairIssue(e.target.value)}
                  className="form-input"
                  style={{ background: 'var(--sidebar-bg)', minHeight: '80px' }}
                  placeholder="Describe the failure, hardware defect, or diagnostic issue..."
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="repair-priority">Urgency Priority</label>
                <select
                  id="repair-priority"
                  value={repairPriority}
                  onChange={(e) => setRepairPriority(e.target.value as any)}
                  className="form-input"
                  style={{ background: 'var(--sidebar-bg)' }}
                >
                  <option value="Low">Low (Non-blocking issue)</option>
                  <option value="Medium">Medium (Minor defect)</option>
                  <option value="High">High (Restricts usage)</option>
                </select>
              </div>
            </div>
          )}
        </Modal>

      </div>
    );
  };

  // Dispatch rendering based on corporate role
  switch (currentUser.role) {
    case 'Administrator':
      return renderAdminDashboard();
    case 'Asset Manager':
      return renderAssetManagerDashboard();
    case 'Department Head':
      return renderDepartmentHeadDashboard();
    case 'Employee':
    default:
      return renderEmployeeDashboard();
  }
};

export default Dashboard;
