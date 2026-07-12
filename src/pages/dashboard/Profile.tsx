import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { useNavigate } from 'react-router-dom';
import { Lock, LogOut, Bell, Globe2, Moon } from 'lucide-react';

export const Profile: React.FC = () => {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [timezone, setTimezone] = useState('GMT-5 (EST)');
  const [notifFreq, setNotifFreq] = useState('instant');

  if (!currentUser) return null;

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert('New passwords do not match.');
      return;
    }
    alert('Password updated successfully.');
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '900px', margin: '0 auto' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Employee Profile</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Manage your profile details, password, and employee preferences.</p>
      </div>

      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(124, 58, 237, 0.15)', color: 'var(--primary)', display: 'grid', placeContent: 'center', fontWeight: 800, fontSize: '1.6rem', border: '2px solid var(--primary-light)' }}>
            {currentUser.firstName[0]}
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{currentUser.firstName} {currentUser.lastName}</h3>
              <Badge variant="primary">{currentUser.role}</Badge>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Department: <strong>{currentUser.department || 'General'}</strong></p>
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'right' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end' }}>
              <Bell size={14} />
              <span>Employee account</span>
            </div>
          </div>
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <Card title="Employee Information" subtitle="Core profile details for your account.">
            <div style={{ display: 'grid', gap: '12px', marginTop: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-secondary)' }}>Employee ID</span><strong>EMP-{currentUser.id}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-secondary)' }}>Department</span><strong>{currentUser.department || 'General'}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-secondary)' }}>Email</span><strong>{currentUser.email}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: 'var(--text-secondary)' }}>Phone</span><strong>{currentUser.phone || 'Not provided'}</strong></div>
            </div>
          </Card>

          <Card title="Password" subtitle="Update your sign-in credentials.">
            <form onSubmit={handlePasswordUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="old-pass">Current Password</label>
                <input id="old-pass" type="password" required className="form-input" placeholder="••••••••" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="new-pass">New Password</label>
                <input id="new-pass" type="password" required className="form-input" placeholder="••••••••" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="confirm-pass">Confirm New Password</label>
                <input id="confirm-pass" type="password" required className="form-input" placeholder="••••••••" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
              </div>
              <Button type="submit" leftIcon={<Lock size={16} />}>Update Password</Button>
            </form>
          </Card>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <Card title="Preferences" subtitle="Adjust your workspace preferences.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="pref-timezone">Timezone</label>
                <select id="pref-timezone" className="form-input" value={timezone} onChange={(e) => setTimezone(e.target.value)} style={{ background: 'var(--sidebar-bg)' }}>
                  <option value="GMT-5 (EST)">GMT-5 (EST)</option>
                  <option value="GMT-8 (PST)">GMT-8 (PST)</option>
                  <option value="GMT+0 (UTC)">GMT+0 (UTC)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="pref-notif">Notification Preferences</label>
                <select id="pref-notif" className="form-input" value={notifFreq} onChange={(e) => setNotifFreq(e.target.value)} style={{ background: 'var(--sidebar-bg)' }}>
                  <option value="instant">Instant</option>
                  <option value="daily">Daily Digest</option>
                  <option value="none">Muted</option>
                </select>
              </div>
              <Button variant="secondary" leftIcon={<Globe2 size={16} />}>Save Preferences</Button>
            </div>
          </Card>

          <Card title="Session" subtitle="Keep your employee portal secure.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}><Moon size={16} /> <span>Theme remains in the approved dark premium style.</span></div>
              <Button variant="secondary" leftIcon={<LogOut size={16} />} onClick={handleLogout}>Logout</Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default Profile;
