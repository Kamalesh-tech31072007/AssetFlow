import React from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { BarChart, LineChart, DonutChart, Heatmap } from '../../components/common/VisualPlaceholders';
import { useNavigate } from 'react-router-dom';
import {
  Laptop,
  CheckSquare,
  Wrench,
  Clock,
  ArrowRightLeft,
  CalendarDays,
  PlusCircle
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { assets, allocations, bookings, maintenanceTickets, transferRequests, activityLogs, categories, departments } = useApp();
  const navigate = useNavigate();

  // Computations based on current state
  const availableCount = assets.filter((a) => a.status === 'Available').length;
  const allocatedCount = assets.filter((a) => a.status === 'Allocated').length;
  const maintenanceToday = maintenanceTickets.filter((t) => t.status !== 'Resolved').length;
  const upcomingReturns = allocations.length;
  const pendingTransfers = transferRequests.filter((tr) => tr.status === 'Pending').length;
  const activeBookings = bookings.filter((b) => b.status !== 'Cancelled').length;

  // ─── Chart Data Mapping ──────────────────────────────────────────

  // 1. Line Chart: Monthly Bookings Usage
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const curYear = new Date().getFullYear();
  const lineChartData = months.map((m, idx) => {
    const count = bookings.filter(b => {
      const d = new Date(b.date);
      return d.getMonth() === idx && d.getFullYear() === curYear;
    }).length;
    return { label: m, value: count };
  });

  // 2. Bar Chart: Asset Category Split
  const barChartData = categories.map(cat => ({
    label: cat.name,
    value: assets.filter(a => a.category === cat.name).length
  })).filter(d => d.value > 0);

  const finalBarData = barChartData.length > 0 ? barChartData : [
    { label: 'Laptops', value: 0 },
    { label: 'Tablets', value: 0 },
    { label: 'Displays', value: 0 },
  ];

  // 3. Donut Chart: Department Distribution
  const colors = ['var(--primary)', 'var(--info)', 'var(--success)', 'var(--warning)', '#f43f5e', '#ec4899', '#3b82f6'];
  const donutChartData = departments.map((d, idx) => ({
    label: d.name,
    value: d.staffCount || 1,
    color: colors[idx % colors.length]
  }));

  const finalDonutData = donutChartData.length > 0 ? donutChartData : [
    { label: 'No Departments', value: 1, color: 'var(--text-muted)' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Welcome banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Operations Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Overview of corporate inventory allocations, schedules, and compliance.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Button variant="secondary" onClick={() => navigate('/dashboard/reports')}>
            View Reports
          </Button>
          <Button variant="primary" leftIcon={<PlusCircle size={16} />} onClick={() => navigate('/dashboard/assets/register')}>
            Register Asset
          </Button>
        </div>
      </div>

      {/* KPI METRICS GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '16px' }}>
        <Card title={String(availableCount)} subtitle="Available Assets" style={{ padding: '20px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'var(--success-light)', display: 'grid', placeContent: 'center', color: 'var(--success)', marginTop: '8px' }}>
            <Laptop size={16} />
          </div>
        </Card>

        <Card title={String(allocatedCount)} subtitle="Allocated Assets" style={{ padding: '20px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'var(--primary-light)', display: 'grid', placeContent: 'center', color: 'var(--primary)', marginTop: '8px' }}>
            <CheckSquare size={16} />
          </div>
        </Card>

        <Card title={String(maintenanceToday)} subtitle="Maintenance" style={{ padding: '20px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'var(--warning-light)', display: 'grid', placeContent: 'center', color: 'var(--warning)', marginTop: '8px' }}>
            <Wrench size={16} />
          </div>
        </Card>

        <Card title={String(upcomingReturns)} subtitle="Active Handovers" style={{ padding: '20px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'var(--info-light)', display: 'grid', placeContent: 'center', color: 'var(--info)', marginTop: '8px' }}>
            <Clock size={16} />
          </div>
        </Card>

        <Card title={String(pendingTransfers)} subtitle="Pending Transfers" style={{ padding: '20px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'var(--danger-light)', display: 'grid', placeContent: 'center', color: 'var(--danger)', marginTop: '8px' }}>
            <ArrowRightLeft size={16} />
          </div>
        </Card>

        <Card title={String(activeBookings)} subtitle="Active Bookings" style={{ padding: '20px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', display: 'grid', placeContent: 'center', color: 'var(--text-secondary)', marginTop: '8px' }}>
            <CalendarDays size={16} />
          </div>
        </Card>
      </div>

      {/* CHARTS LAYOUT ROW */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        {/* Main Charts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <Card title="Booking Resource Usage History" subtitle="Active monthly count of scheduled bookings and resource checks">
            <LineChart data={lineChartData} />
          </Card>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <Card title="Asset Category Split" subtitle="Inventory units grouped by catalog types">
              <BarChart data={finalBarData} />
            </Card>
            
            <Card title="Department Distribution" subtitle="Active resource allocations per corporate division">
              <DonutChart data={finalDonutData} />
            </Card>
          </div>
        </div>

        {/* Sidebar panels: Quick actions, logs, activity feed */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Quick Actions Card */}
          <Card title="Quick Actions">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Button variant="secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => navigate('/dashboard/bookings')}>
                <CalendarDays size={16} />
                <span>Reserve Conference Room</span>
              </Button>
              
              <Button variant="secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => navigate('/dashboard/maintenance')}>
                <Wrench size={16} />
                <span>File Maintenance Issue</span>
              </Button>

              <Button variant="secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => navigate('/dashboard/allocations')}>
                <ArrowRightLeft size={16} />
                <span>Submit Transfer Request</span>
              </Button>
            </div>
          </Card>

          {/* Activity Feed Card */}
          <Card title="Live Activity Feed" subtitle="Real-time operations log auditing system changes">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '300px', overflowY: 'auto' }}>
              {activityLogs.length === 0 ? (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No audit events logged yet.</p>
              ) : (
                activityLogs.slice(0, 6).map((log) => (
                  <div key={log.id} style={{ display: 'flex', flexDirection: 'column', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>{log.action}</span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{log.timestamp}</span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{log.details}</p>
                    <span style={{ fontSize: '0.7rem', color: 'var(--primary)', marginTop: '2px' }}>{log.userEmail}</span>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* HEATMAP CALENDAR ROW */}
      <Card title="Maintenance Frequency Heatmap" subtitle="Year-to-date visualization of repair and inspection operations">
        <Heatmap />
      </Card>
    </div>
  );
};

export default Dashboard;
