import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Building,
  Laptop,
  ArrowLeftRight,
  Bookmark,
  Wrench,
  ShieldCheck,
  BarChart3,
  Bell,
  User as UserIcon,
  LogOut,
  Search,
  Settings,
  ChevronDown,
  Trash2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, logout, deleteAccount, notifications, markNotificationRead } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');

  if (!currentUser) {
    return null;
  }

  // Sidebar Menu configuration with role tags
  const menuItems = [
    { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={18} />, roles: ['Administrator', 'Asset Manager', 'Department Head', 'Employee'] },
    { label: 'Organization Setup', path: '/dashboard/org-setup', icon: <Building size={18} />, roles: ['Administrator'] },
    { label: 'Assets', path: '/dashboard/assets', icon: <Laptop size={18} />, roles: ['Administrator', 'Asset Manager', 'Department Head'] },
    { label: 'Asset Allocation', path: '/dashboard/allocations', icon: <ArrowLeftRight size={18} />, roles: ['Administrator', 'Asset Manager', 'Department Head', 'Employee'] },
    { label: 'Resource Booking', path: '/dashboard/bookings', icon: <Bookmark size={18} />, roles: ['Administrator', 'Asset Manager', 'Department Head', 'Employee'] },
    { label: 'Maintenance', path: '/dashboard/maintenance', icon: <Wrench size={18} />, roles: ['Administrator', 'Asset Manager', 'Department Head', 'Employee'] },
    { label: 'Audit', path: '/dashboard/audit', icon: <ShieldCheck size={18} />, roles: ['Administrator'] },
    { label: 'Reports', path: '/dashboard/reports', icon: <BarChart3 size={18} />, roles: ['Administrator', 'Asset Manager'] },
    { label: 'Notifications', path: '/dashboard/notifications', icon: <Bell size={18} />, roles: ['Administrator', 'Asset Manager', 'Department Head', 'Employee'] },
    { label: 'Profile', path: '/dashboard/profile', icon: <UserIcon size={18} />, roles: ['Administrator', 'Asset Manager', 'Department Head', 'Employee'] }
  ];

  // Filter menu based on user role
  const filteredMenu = menuItems.filter(item => item.roles.includes(currentUser.role));

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you absolutely sure you want to delete your account? This action is irreversible.')) {
      deleteAccount(currentUser.email);
      navigate('/');
    }
  };

  const unreadNotifications = notifications.filter(n => !n.read);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--background)', color: 'var(--text-primary)', position: 'relative' }}>
      {/* Grid Overlay background */}
      <div className="grid-pattern" />

      {/* LEFT SIDEBAR */}
      <aside
        style={{
          width: '280px',
          backgroundColor: 'var(--sidebar-bg)',
          borderRight: '1px solid rgba(255, 255, 255, 0.05)',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 100,
          position: 'sticky',
          top: 0,
          height: '100vh',
        }}
      >
        {/* Sidebar Logo Header */}
        <div
          style={{
            padding: '24px 32px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #a78bfa, #7c3aed)',
              display: 'grid',
              placeContent: 'center',
              fontWeight: 800,
              fontSize: '1.2rem',
              color: 'white',
              boxShadow: '0 0 15px rgba(124,58,237,0.4)',
            }}
          >
            A
          </div>
          <span style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.02em', background: 'linear-gradient(to right, #ffffff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            AssetFlow
          </span>
        </div>

        {/* Sidebar Navigation */}
        <nav style={{ padding: '24px 16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
          {filteredMenu.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.label}
                to={item.path}
                className={`sidebar-link ${isActive ? 'active' : ''}`}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer Logged in User Summary */}
        <div
          style={{
            padding: '20px 24px',
            borderTop: '1px solid rgba(255, 255, 255, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.05)',
                display: 'grid',
                placeContent: 'center',
                fontWeight: 600,
                color: 'var(--primary)',
                border: '1px solid var(--primary-light)',
              }}
            >
              {currentUser.firstName[0]}
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <h5 style={{ fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentUser.firstName} {currentUser.lastName}
              </h5>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {currentUser.email}
              </p>
            </div>
          </div>
          
          <button
            onClick={handleLogout}
            className="sidebar-link"
            style={{
              background: 'transparent',
              border: 'none',
              width: '100%',
              padding: '8px 12px',
              color: '#f87171',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '0.85rem',
            }}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* RIGHT CONTENT FRAME */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* TOP NAVIGATION BAR */}
        <header
          style={{
            height: '70px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 32px',
            position: 'sticky',
            top: 0,
            backgroundColor: 'rgba(5, 8, 22, 0.7)',
            backdropFilter: 'blur(12px)',
            zIndex: 99,
          }}
        >
          {/* Top Bar Search */}
          <div style={{ display: 'flex', alignItems: 'center', position: 'relative', width: '260px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Quick search assets..."
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: '8px',
                padding: '8px 12px 8px 36px',
                fontSize: '0.85rem',
                color: 'var(--text-primary)',
                outline: 'none',
              }}
            />
          </div>

          {/* Top Bar Right Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {/* Notification Bell Icon */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  padding: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  borderRadius: '50%',
                }}
                className="btn-ghost"
              >
                <Bell size={20} />
                {unreadNotifications.length > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '2px',
                      right: '2px',
                      background: 'var(--danger)',
                      color: 'white',
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      borderRadius: '50%',
                      width: '16px',
                      height: '16px',
                      display: 'grid',
                      placeContent: 'center',
                      boxShadow: '0 0 5px var(--danger)',
                    }}
                  >
                    {unreadNotifications.length}
                  </span>
                )}
              </button>

              {/* Quick Notifications Overlay Panel */}
              <AnimatePresence>
                {isNotifOpen && (
                  <>
                    <div style={{ position: 'fixed', inset: 0, zIndex: 100 }} onClick={() => setIsNotifOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 15 }}
                      className="glass"
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: '40px',
                        width: '320px',
                        maxHeight: '400px',
                        overflowY: 'auto',
                        padding: '16px',
                        zIndex: 101,
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '8px' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>Recent Notifications</span>
                        <Link to="/dashboard/notifications" style={{ fontSize: '0.75rem', color: 'var(--primary)', textDecoration: 'none' }} onClick={() => setIsNotifOpen(false)}>
                          View All
                        </Link>
                      </div>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {notifications.slice(0, 4).map((n) => (
                          <div
                            key={n.id}
                            style={{
                              padding: '8px',
                              borderRadius: '6px',
                              background: n.read ? 'transparent' : 'rgba(255,255,255,0.02)',
                              borderLeft: n.read ? 'none' : '2px solid var(--primary)',
                              cursor: 'pointer',
                            }}
                            onClick={() => {
                              markNotificationRead(n.id);
                              setIsNotifOpen(false);
                              navigate('/dashboard/notifications');
                            }}
                          >
                            <h6 style={{ fontSize: '0.8rem', fontWeight: 600, color: n.read ? 'var(--text-secondary)' : 'var(--text-primary)' }}>{n.title}</h6>
                            <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.message}</p>
                            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>{n.timestamp}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Dropdown avatar trigger */}
            <div style={{ position: 'relative' }}>
              <div
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer',
                  padding: '4px 8px',
                  borderRadius: '20px',
                  transition: 'var(--transition)',
                }}
                className="btn-ghost"
              >
                {/* Avatar */}
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'rgba(124, 58, 237, 0.15)',
                    color: 'var(--primary)',
                    display: 'grid',
                    placeContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    border: '1px solid var(--primary-light)',
                  }}
                >
                  {currentUser.firstName[0]}
                </div>
                {/* Role Badge */}
                <span
                  style={{
                    fontSize: '0.7rem',
                    padding: '2px 8px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    borderRadius: '20px',
                    color: 'var(--text-secondary)',
                    fontWeight: 600,
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  {currentUser.role}
                </span>
                <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />
              </div>

              {/* Profile Context Dropdown */}
              <AnimatePresence>
                {isProfileOpen && (
                  <>
                    <div style={{ position: 'fixed', inset: 0, zIndex: 100 }} onClick={() => setIsProfileOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 15 }}
                      className="glass"
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: '40px',
                        width: '200px',
                        padding: '8px',
                        zIndex: 101,
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
                      }}
                    >
                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          navigate('/dashboard/profile');
                        }}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', border: 'none', background: 'transparent', padding: '10px 12px', fontSize: '0.85rem', color: 'var(--text-primary)', cursor: 'pointer', textAlign: 'left', borderRadius: '6px' }}
                        className="btn-ghost"
                      >
                        <UserIcon size={14} />
                        <span>Profile Menu</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsProfileOpen(false);
                          navigate('/dashboard/settings');
                        }}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', border: 'none', background: 'transparent', padding: '10px 12px', fontSize: '0.85rem', color: 'var(--text-primary)', cursor: 'pointer', textAlign: 'left', borderRadius: '6px' }}
                        className="btn-ghost"
                      >
                        <Settings size={14} />
                        <span>Settings</span>
                      </button>
                      
                      <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '4px 0' }} />
                      
                      <button
                        onClick={handleDeleteAccount}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', border: 'none', background: 'transparent', padding: '10px 12px', fontSize: '0.85rem', color: '#ef4444', cursor: 'pointer', textAlign: 'left', borderRadius: '6px' }}
                        className="btn-ghost"
                      >
                        <Trash2 size={14} />
                        <span>Delete Account</span>
                      </button>
                      <button
                        onClick={handleLogout}
                        style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', border: 'none', background: 'transparent', padding: '10px 12px', fontSize: '0.85rem', color: '#f87171', cursor: 'pointer', textAlign: 'left', borderRadius: '6px' }}
                        className="btn-ghost"
                      >
                        <LogOut size={14} />
                        <span>Logout</span>
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* MAIN BODY AREA WITH CONTENT SPACING */}
        <main style={{ flex: 1, padding: '40px', overflowY: 'auto', position: 'relative' }}>
          {children}
        </main>
      </div>
    </div>
  );
};
export default DashboardLayout;
