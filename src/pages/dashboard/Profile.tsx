import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { Alert } from '../../components/common/Alert';
import { useNavigate } from 'react-router-dom';
import { User, Lock, Trash2, CheckCircle, ShieldAlert } from 'lucide-react';

export const Profile: React.FC = () => {
  const { currentUser, deleteAccount } = useApp();
  const navigate = useNavigate();

  // Password fields
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Preferences state
  const [timezone, setTimezone] = useState('GMT-5 (EST)');
  const [notifFreq, setNotifFreq] = useState('instant');

  // Deletion state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [confirmEmailVal, setConfirmEmailVal] = useState('');

  if (!currentUser) return null;

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      alert('New passwords do not match.');
      return;
    }
    alert('Security credentials successfully updated.');
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleAccountDeletion = () => {
    if (confirmEmailVal.toLowerCase() === currentUser.email.toLowerCase()) {
      deleteAccount(currentUser.email);
      setIsDeleteModalOpen(false);
      alert('Your corporate account registration has been terminated.');
      navigate('/');
    } else {
      alert('Verification email input does not match current account email.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px', margin: '0 auto' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Custodian Profile Details</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Modify your profile attributes, interface preferences, and security passwords.</p>
      </div>

      {/* Profile Card Summary */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
          {/* Large Avatar */}
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(124, 58, 237, 0.15)',
              color: 'var(--primary)',
              display: 'grid',
              placeContent: 'center',
              fontWeight: 800,
              fontSize: '1.6rem',
              border: '2px solid var(--primary-light)',
            }}
          >
            {currentUser.firstName[0]}
          </div>

          <div style={{ flex: 1, minWidth: '200px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{currentUser.firstName} {currentUser.lastName}</h3>
              <Badge variant={currentUser.role === 'Administrator' ? 'danger' : currentUser.role === 'Asset Manager' ? 'warning' : 'primary'}>
                {currentUser.role}
              </Badge>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Divisional sector: <strong>{currentUser.department || 'General Operations'}</strong>
            </p>
          </div>

          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'right' }}>
            <span>Status: </span>
            <Badge variant="success">Active Custodian</Badge>
          </div>
        </div>
      </Card>

      {/* Grid columns */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Left Column Security */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Password update */}
          <Card title="Update Credentials" subtitle="Modify your workspace security settings.">
            <form onSubmit={handlePasswordUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="old-pass">Current Password</label>
                <input
                  id="old-pass"
                  type="password"
                  required
                  className="form-input"
                  placeholder="••••••••"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="new-pass">New Password</label>
                <input
                  id="new-pass"
                  type="password"
                  required
                  className="form-input"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="confirm-pass">Confirm New Password</label>
                <input
                  id="confirm-pass"
                  type="password"
                  required
                  className="form-input"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>

              <Button type="submit">Update Credentials</Button>
            </form>
          </Card>
        </div>

        {/* Right Column Preferences */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Preferences */}
          <Card title="Interface Preferences" subtitle="Configure system localization parameters.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' }}>
              
              <div className="form-group">
                <label className="form-label" htmlFor="pref-timezone">Local Timezone Offset</label>
                <select
                  id="pref-timezone"
                  className="form-input"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  style={{ background: 'var(--sidebar-bg)' }}
                >
                  <option value="GMT-5 (EST)">GMT-5 (EST - New York)</option>
                  <option value="GMT-8 (PST)">GMT-8 (PST - San Francisco)</option>
                  <option value="GMT+0 (UTC)">GMT+0 (UTC - London)</option>
                  <option value="GMT+5.5 (IST)">GMT+5.5 (IST - New Delhi)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="pref-notif">Notifications Cadence</label>
                <select
                  id="pref-notif"
                  className="form-input"
                  value={notifFreq}
                  onChange={(e) => setNotifFreq(e.target.value)}
                  style={{ background: 'var(--sidebar-bg)' }}
                >
                  <option value="instant">Instant Real-Time Alerts</option>
                  <option value="daily">Daily Operations Digests</option>
                  <option value="none">Suspended Inbox Delivery</option>
                </select>
              </div>

              <Button variant="secondary" onClick={() => alert('Interface configurations updated successfully.')}>
                Save Preferences
              </Button>
            </div>
          </Card>

          {/* Delete Account Card */}
          <Card title="Terminate Registration" subtitle="Remove your active credentials and allocations from the directory database.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' }}>
              <Alert variant="danger">
                Warning: Terminating your profile will deallocate all custodial hardware from your account record.
              </Alert>
              <Button variant="danger" onClick={() => setIsDeleteModalOpen(true)} leftIcon={<Trash2 size={16} />}>
                Terminate Account Profile
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Workspace Account Deletion"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>Abort Termination</Button>
            <Button variant="danger" onClick={handleAccountDeletion}>Confirm Profile Deletion</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <Alert variant="danger">
            <div style={{ display: 'flex', gap: '8px' }}>
              <ShieldAlert size={18} style={{ flexShrink: 0 }} />
              <span>
                To proceed with terminating account <strong>{currentUser.email}</strong>, type your exact email address in the verification box below.
              </span>
            </div>
          </Alert>

          <div className="form-group">
            <label className="form-label" htmlFor="confirm-email">Verification Email</label>
            <input
              id="confirm-email"
              type="text"
              className="form-input"
              placeholder={currentUser.email}
              value={confirmEmailVal}
              onChange={(e) => setConfirmEmailVal(e.target.value)}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
export default Profile;
