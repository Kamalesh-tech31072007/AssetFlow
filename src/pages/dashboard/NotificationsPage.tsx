import React, { useState } from 'react';
import { useApp, SystemNotification } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Bell, BellOff, CheckCheck, Inbox, MessageSquare, Wrench, Bookmark, ArrowRightLeft } from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead, currentUser } = useApp();
  const [filter, setFilter] = useState<'all' | 'system' | 'booking' | 'maintenance' | 'allocation'>('all');

  const handleMarkRead = (id: string) => {
    markNotificationRead(id);
  };

  const handleMarkAllRead = () => {
    markAllNotificationsRead();
    alert('All notifications marked as read.');
  };

  const employeeNotifications = notifications.filter((notification) => notification.title.toLowerCase().includes('booking') || notification.title.toLowerCase().includes('maintenance') || notification.title.toLowerCase().includes('transfer') || notification.title.toLowerCase().includes('asset') || notification.title.toLowerCase().includes('return') || notification.title.toLowerCase().includes('assigned') || notification.title.toLowerCase().includes('reminder'));
  const filteredNotifs = employeeNotifications.filter((n) => filter === 'all' || n.type === filter);

  // Grouping notifications:
  // In our context:
  // n-1: title: "New Transfer Request", Message: "...", type: "allocation", timestamp: "2 hours ago", read: false
  // n-2: title: "Maintenance Update", timestamp: "Yesterday", read: true
  // n-3: title: "Booking Confirmed", timestamp: "5 hours ago", read: false

  const todayNotifs = filteredNotifs.filter(n => n.timestamp.includes('hours') || n.timestamp.includes('now'));
  const yesterdayNotifs = filteredNotifs.filter(n => n.timestamp.includes('Yesterday'));
  const olderNotifs = filteredNotifs.filter(n => !n.timestamp.includes('hours') && !n.timestamp.includes('now') && !n.timestamp.includes('Yesterday'));

  const getIcon = (type: SystemNotification['type']) => {
    switch (type) {
      case 'booking':
        return <Bookmark size={16} style={{ color: 'var(--info)' }} />;
      case 'maintenance':
        return <Wrench size={16} style={{ color: 'var(--warning)' }} />;
      case 'allocation':
        return <ArrowRightLeft size={16} style={{ color: 'var(--primary)' }} />;
      default:
        return <Bell size={16} style={{ color: 'var(--text-secondary)' }} />;
    }
  };

  const renderNotifItem = (n: SystemNotification) => (
    <div
      key={n.id}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '16px',
        padding: '16px',
        borderRadius: 'var(--radius-md)',
        background: n.read ? 'rgba(255, 255, 255, 0.01)' : 'rgba(124, 58, 237, 0.04)',
        border: '1px solid rgba(255, 255, 255, 0.04)',
        transition: 'var(--transition)',
        cursor: 'pointer',
      }}
      onClick={() => handleMarkRead(n.id)}
    >
      {/* Icon circle */}
      <div
        style={{
          width: '36px',
          height: '36px',
          borderRadius: '50%',
          background: 'rgba(255, 255, 255, 0.03)',
          display: 'grid',
          placeContent: 'center',
          flexShrink: 0,
        }}
      >
        {getIcon(n.type)}
      </div>

      {/* Message content */}
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h5 style={{ fontSize: '0.9rem', fontWeight: n.read ? 600 : 700, color: n.read ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
            {n.title}
          </h5>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{n.timestamp}</span>
        </div>
        <p style={{ fontSize: '0.85rem', color: n.read ? 'var(--text-muted)' : 'var(--text-secondary)', marginTop: '4px' }}>
          {n.message}
        </p>
      </div>

      {/* Unread circle */}
      {!n.read && (
        <span
          style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: 'var(--primary)',
            alignSelf: 'center',
            boxShadow: '0 0 8px var(--primary)',
          }}
        />
      )}
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Notification Inbox</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Stay informed on your booking confirmations, maintenance changes, transfers, and assigned assets.</p>
        </div>
        
        {employeeNotifications.some(n => !n.read) && (
          <Button variant="secondary" onClick={handleMarkAllRead} leftIcon={<CheckCheck size={16} />}>
            Mark All Read
          </Button>
        )}
      </div>

      {/* Toolbar Filter Filters */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto' }}>
        {(['all', 'system', 'booking', 'maintenance', 'allocation'] as const).map((t) => (
          <Button
            key={t}
            variant={filter === t ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setFilter(t)}
            style={{ textTransform: 'capitalize' }}
          >
            {t === 'all' ? 'All Alerts' : t}
          </Button>
        ))}
      </div>

      {/* Notifications listings grouped */}
      <Card>
        {filteredNotifs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
            <Inbox size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
            <h4>No notifications found</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Your operational workspace mailbox is completely clean.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Today */}
            {todayNotifs.length > 0 && (
              <div>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
                  Today
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {todayNotifs.map(renderNotifItem)}
                </div>
              </div>
            )}

            {/* Yesterday */}
            {yesterdayNotifs.length > 0 && (
              <div>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
                  Yesterday
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {yesterdayNotifs.map(renderNotifItem)}
                </div>
              </div>
            )}

            {/* Older */}
            {olderNotifs.length > 0 && (
              <div>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
                  Older
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {olderNotifs.map(renderNotifItem)}
                </div>
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
};
export default NotificationsPage;
