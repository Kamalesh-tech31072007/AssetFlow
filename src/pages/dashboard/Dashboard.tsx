import React from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { BarChart, LineChart, DonutChart } from '../../components/common/VisualPlaceholders';
import { useNavigate } from 'react-router-dom';
import {
  Laptop,
  CalendarDays,
  Wrench,
  ArrowRightLeft,
  Clock3,
  Bell,
  PlusCircle,
  ArrowUpRight
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { assets, allocations, bookings, maintenanceTickets, transferRequests, notifications, currentUser } = useApp();
  const navigate = useNavigate();

  const myAssets = allocations.filter((allocation) => allocation.userId === currentUser?.id && allocation.status === 'Active').length;
  const activeBookings = bookings.filter((booking) => booking.userId === currentUser?.id && booking.status !== 'Cancelled').length;
  const pendingMaintenance = maintenanceTickets.filter((ticket) => ticket.status !== 'Resolved' && ticket.assetName).length;
  const pendingTransfers = transferRequests.filter((request) => request.fromUserId === currentUser?.id && request.status === 'Pending').length;
  const upcomingReturns = allocations.filter((allocation) => allocation.userId === currentUser?.id && allocation.status === 'Active').length;
  const unreadNotifications = notifications.filter((notification) => !notification.read).length;

  const recentActivity = [
    { title: 'Booked Conference Room', detail: 'Conference Room Alpha reserved for a design review', time: '12 min ago' },
    { title: 'Maintenance Submitted', detail: 'Screen issue reported for your assigned laptop', time: '1 hr ago' },
    { title: 'Transfer Requested', detail: 'Asset transfer request sent for review', time: '2 hrs ago' },
    { title: 'Asset Returned', detail: 'Docking station handback recorded successfully', time: 'Yesterday' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Employee Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>A focused view of your assigned assets, bookings, and pending requests.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={() => navigate('/dashboard/bookings')}>
            Book Resource
          </Button>
          <Button variant="primary" leftIcon={<PlusCircle size={16} />} onClick={() => navigate('/dashboard/maintenance')}>
            Raise Maintenance Request
          </Button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', gap: '16px' }}>
        <Card title={String(myAssets)} subtitle="My Assets" style={{ padding: '20px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'var(--primary-light)', display: 'grid', placeContent: 'center', color: 'var(--primary)', marginTop: '8px' }}>
            <Laptop size={16} />
          </div>
        </Card>

        <Card title={String(activeBookings)} subtitle="Active Bookings" style={{ padding: '20px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'var(--info-light)', display: 'grid', placeContent: 'center', color: 'var(--info)', marginTop: '8px' }}>
            <CalendarDays size={16} />
          </div>
        </Card>

        <Card title={String(pendingMaintenance)} subtitle="Pending Maintenance Requests" style={{ padding: '20px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'var(--warning-light)', display: 'grid', placeContent: 'center', color: 'var(--warning)', marginTop: '8px' }}>
            <Wrench size={16} />
          </div>
        </Card>

        <Card title={String(pendingTransfers)} subtitle="Pending Transfer Requests" style={{ padding: '20px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'var(--danger-light)', display: 'grid', placeContent: 'center', color: 'var(--danger)', marginTop: '8px' }}>
            <ArrowRightLeft size={16} />
          </div>
        </Card>

        <Card title={String(upcomingReturns)} subtitle="Upcoming Returns" style={{ padding: '20px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', display: 'grid', placeContent: 'center', color: 'var(--text-secondary)', marginTop: '8px' }}>
            <Clock3 size={16} />
          </div>
        </Card>

        <Card title={String(unreadNotifications)} subtitle="Unread Notifications" style={{ padding: '20px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'var(--success-light)', display: 'grid', placeContent: 'center', color: 'var(--success)', marginTop: '8px' }}>
            <Bell size={16} />
          </div>
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <Card title="My Asset Activity" subtitle="Usage summary for your assigned equipment and requests">
            <LineChart data={[{ label: 'Allocated Assets', value: myAssets }, { label: 'Maintenance History', value: pendingMaintenance }, { label: 'Booking Frequency', value: activeBookings }, { label: 'Upcoming Returns', value: upcomingReturns }]} />
          </Card>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <Card title="Asset Activity" subtitle="Current assigned asset mix">
              <BarChart data={[{ label: 'Laptop', value: myAssets }, { label: 'App Access', value: 2 }, { label: 'Mobile', value: 1 }, { label: 'Extras', value: 2 }]} />
            </Card>

            <Card title="Maintenance Status" subtitle="Open issue overview">
              <DonutChart data={[{ label: 'Pending', value: pendingMaintenance, color: 'var(--warning)' }, { label: 'Resolved', value: Math.max(0, 3 - pendingMaintenance), color: 'var(--success)' }, { label: 'In Review', value: pendingTransfers, color: 'var(--primary)' }]} />
            </Card>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <Card title="Quick Actions">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Button variant="secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => navigate('/dashboard/bookings')}>
                <CalendarDays size={16} />
                <span>Book Resource</span>
              </Button>
              <Button variant="secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => navigate('/dashboard/maintenance')}>
                <Wrench size={16} />
                <span>Raise Maintenance Request</span>
              </Button>
              <Button variant="secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => navigate('/dashboard/allocations')}>
                <ArrowRightLeft size={16} />
                <span>Request Asset Transfer</span>
              </Button>
              <Button variant="secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => navigate('/dashboard/allocations')}>
                <ArrowUpRight size={16} />
                <span>Request Asset Return</span>
              </Button>
            </div>
          </Card>

          <Card title="My Recent Activity" subtitle="Recent actions from your employee workspace">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '300px', overflowY: 'auto' }}>
              {recentActivity.map((activity, index) => (
                <div key={index} style={{ display: 'flex', flexDirection: 'column', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>{activity.title}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{activity.time}</span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{activity.detail}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
