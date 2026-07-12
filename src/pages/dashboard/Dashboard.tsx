import React from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { BarChart, DonutChart } from '../../components/common/VisualPlaceholders';
import { useNavigate } from 'react-router-dom';
import {
  Laptop,
  PlusCircle,
  Building,
  Users,
  FolderPlus,
  ArrowLeftRight,
  BarChart3,
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const {
    assets,
    allocations,
    activityLogs,
    categories,
    departments,
    notifications,
    currentUser,
    users,
    allocationSummary,
  } = useApp();
  const navigate = useNavigate();

  if (!currentUser) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Loading user workspace...</div>;
  }

  // =========================================================================
  // 1. ADMINISTRATOR DASHBOARD
  // =========================================================================
  const renderAdminDashboard = () => {
    const totalAssets = allocationSummary?.totalAssets ?? categories.reduce((sum, c) => sum + (c.totalUnits || 0), 0);
    const availableCount = allocationSummary?.availableUnits ?? categories.reduce((sum, c) => sum + (c.availableCount || 0), 0);
    const allocatedCount = allocationSummary?.allocatedUnits ?? categories.reduce((sum, c) => sum + (c.allocatedUnits || 0), 0);
    const deptCount = departments.length;
    const totalUsers = users.length;
    const deptHeadCount = users.filter((u) => u.role === 'Department Head').length;
    const assetManagerCount = users.filter((u) => u.role === 'Asset Manager').length;

    const barChartData = categories.map(cat => ({
      label: cat.name,
      value: cat.allocatedUnits || 0
    })).filter(d => d.value > 0);
    const finalBarData = barChartData.length > 0 ? barChartData : [{ label: 'Empty', value: 0 }];

    const colors = ['var(--primary)', 'var(--info)', 'var(--success)', 'var(--warning)', '#f43f5e', '#ec4899', '#3b82f6'];
    const donutChartData = departments.map((d, idx) => ({
      label: d.name,
      value: d.assetCount || 0,
      color: colors[idx % colors.length]
    })).filter(d => d.value > 0);
    const finalDonutData = donutChartData.length > 0 ? donutChartData : [{ label: 'None', value: 1, color: 'var(--text-muted)' }];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {/* Banner */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Administrator Operations Control</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Global ERP statistics, corporate department controls, and directory maps.</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Button variant="secondary" onClick={() => navigate('/dashboard/reports')}>
              Reports
            </Button>
            <Button variant="primary" onClick={() => navigate('/dashboard/org-setup')}>
              Manage Organization
            </Button>
          </div>
        </div>

        {/* KPI Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          <Card title={String(deptCount)} subtitle="Total Departments" />
          <Card title={String(categories.length)} subtitle="Total Categories" />
          <Card title={String(totalAssets)} subtitle="Total Assets" />
          <Card title={String(allocatedCount)} subtitle="Allocated Units" />
          <Card title={String(availableCount)} subtitle="Available Units" />
          <Card title={`${allocationSummary?.utilizationPercent ?? (totalAssets > 0 ? ((allocatedCount / totalAssets) * 100).toFixed(1) : '0.0')}%`} subtitle="Utilization %" />
        </div>

        {/* Charts + Activity Feed */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <Card title="Asset Category Split">
                <BarChart data={finalBarData} />
              </Card>
              <Card title="Department Asset Distribution">
                <DonutChart data={finalDonutData} />
              </Card>
            </div>

            {/* Dept allocation breakdown */}
            {allocationSummary && allocationSummary.departmentDistribution.length > 0 && (
              <Card title="Department Asset Breakdown" subtitle="Assets currently allocated per department">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {allocationSummary.departmentDistribution.map((d, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', borderRadius: '6px', background: 'rgba(255,255,255,0.02)' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{d.department_name}</span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 700 }}>{d.allocated_units} units</span>
                    </div>
                  ))}
                </div>
              </Card>
            )}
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
                <Button variant="secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => navigate('/dashboard/assets/register')}>
                  <Laptop size={16} />
                  <span>Register Asset</span>
                </Button>
                <Button variant="secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => navigate('/dashboard/allocations')}>
                  <ArrowLeftRight size={16} />
                  <span>Allocate to Department</span>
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
    const assetsWaiting = allocationSummary?.availableUnits ?? categories.reduce((sum, c) => sum + (c.availableCount || 0), 0);
    const activeAllocCount = allocationSummary?.allocatedUnits ?? allocations.reduce((sum, al) => sum + al.allocatedUnits, 0);
    const registeredToday = assets.filter(a => {
      const today = new Date().toISOString().split('T')[0];
      return a.purchaseDate === today;
    }).length;

    const recentAllocations = allocations.filter(al => al.status === 'Active').slice(0, 5);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Asset Management Center</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Review inventory, handle department allocations, and monitor asset distribution.</p>
          </div>
          <div>
            <Button variant="primary" leftIcon={<PlusCircle size={16} />} onClick={() => navigate('/dashboard/assets/register')}>
              Register New Asset
            </Button>
          </div>
        </div>

        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          <Card title={String(assetsWaiting)} subtitle="Available for Allocation" />
          <Card title={String(activeAllocCount)} subtitle="Active Dept Allocations" />
          <Card title={String(departments.length)} subtitle="Total Departments" />
          <Card title={String(registeredToday)} subtitle="Assets Registered Today" />
        </div>

        {/* Active Allocations */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          <Card title="Recent Department Allocations" subtitle="Assets currently assigned to departments">
            {recentAllocations.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '16px 0' }}>No active allocations yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {recentAllocations.map((alloc) => (
                  <div key={alloc.id} style={{ border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '12px', background: 'rgba(255,255,255,0.01)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{alloc.categoryName}</span>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        Department: <strong>{alloc.departmentName}</strong> - {alloc.allocatedUnits} units
                      </p>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{alloc.allocatedAt}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Quick Links">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Button variant="secondary" onClick={() => navigate('/dashboard/assets')}>Inventory Directory</Button>
              <Button variant="secondary" onClick={() => navigate('/dashboard/allocations')}>Department Allocations</Button>
              <Button variant="secondary" onClick={() => navigate('/dashboard/reports')}>View Reports</Button>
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

    const myDept = departments.find(d => d.id === myDeptId);
    const deptEmployees = users.filter((u) => u.departmentId === myDeptId);
    const deptAllocations = allocations.filter(al => al.departmentId === myDeptId && al.status === 'Active');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Department Control Panel</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
              {myDept ? `Managing: ${myDept.name}` : 'Manage your department assets and team overview.'}
            </p>
          </div>
          <Button variant="primary" onClick={() => navigate('/dashboard/allocations')}>
            View Allocations
          </Button>
        </div>

        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
          <Card title={String(deptAllocations.reduce((sum, al) => sum + al.allocatedUnits, 0))} subtitle="Assets Allocated to My Dept" />
          <Card title={String(deptEmployees.length)} subtitle="Employees In My Department" />
          <Card title={String(myDept?.assetCount || 0)} subtitle="Total Dept Asset Count" />
          <Card title={String(notifications.filter(n => !n.read).length)} subtitle="Unread Notifications" />
        </div>

        {/* Department asset list */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          <Card title="Department Asset Holdings" subtitle="Assets currently allocated to your department">
            {deptAllocations.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '16px 0' }}>No assets currently allocated to this department.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {deptAllocations.map((alloc) => (
                  <div key={alloc.id} style={{ border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', padding: '12px', background: 'rgba(255,255,255,0.01)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{alloc.categoryName}</span>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{alloc.allocatedUnits} units</p>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Since {alloc.allocatedAt}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card title="Quick Actions">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Button variant="secondary" onClick={() => navigate('/dashboard/reports')}>Department Report</Button>
              <Button variant="secondary" onClick={() => navigate('/dashboard/allocations')}>View All Allocations</Button>
            </div>
          </Card>
        </div>

        {/* Team List */}
        <Card title="Team Members" subtitle="Employees in your department">
          {deptEmployees.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No employees assigned to this department yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {deptEmployees.map(emp => (
                <div key={emp.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: '6px', background: 'rgba(255,255,255,0.02)' }}>
                  <div>
                    <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{emp.firstName} {emp.lastName}</span>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{emp.email}</p>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600 }}>{emp.role}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    );
  };

  // =========================================================================
  // 4. EMPLOYEE DASHBOARD
  // =========================================================================
  const renderEmployeeDashboard = () => {
    const myDeptId = currentUser.departmentId;
    const myDept = departments.find(d => d.id === myDeptId);
    const myDeptAllocations = allocations.filter(al => al.departmentId === myDeptId && al.status === 'Active');
    const unreadNotifCount = notifications.filter(n => !n.read).length;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Employee Portal</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
              Welcome, {currentUser.firstName}. {myDept ? `Your department: ${myDept.name}.` : 'You are not yet assigned to a department.'}
            </p>
          </div>
        </div>

        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
          <Card title={myDept?.name || 'Unassigned'} subtitle="My Department" />
          <Card title={String(myDeptAllocations.reduce((sum, al) => sum + al.allocatedUnits, 0))} subtitle="Department Assets" />
          <Card title={String(unreadNotifCount)} subtitle="Unread Notifications" />
        </div>

        {/* Department Assets */}
        <Card title="Department Asset Holdings" subtitle="Assets allocated to your department">
          {myDeptAllocations.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '16px 0' }}>
              {myDeptId ? 'No assets currently allocated to your department.' : 'You are not yet assigned to a department. Please contact your administrator.'}
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {myDeptAllocations.map((alloc) => (
                <div key={alloc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', borderRadius: '6px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                  <div>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{alloc.categoryName}</span>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{alloc.allocatedUnits} units</p>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Since {alloc.allocatedAt}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Recent Notifications */}
        <Card title="Recent Notifications">
          {notifications.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No notifications yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {notifications.slice(0, 5).map((n) => (
                <div key={n.id} style={{ padding: '10px', borderRadius: '6px', background: n.read ? 'transparent' : 'rgba(255,255,255,0.02)', borderLeft: n.read ? 'none' : '2px solid var(--primary)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{n.title}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{n.timestamp}</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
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
