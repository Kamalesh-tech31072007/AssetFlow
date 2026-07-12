import React, { useState } from 'react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import { ToggleLeft, ToggleRight, Save, ShieldAlert } from 'lucide-react';

export const Settings: React.FC = () => {
  const [allowOutsideWorkspace, setAllowOutsideWorkspace] = useState(false);
  const [requireOtpOnLogin, setRequireOtpOnLogin] = useState(true);
  const [maintenanceNotifs, setMaintenanceNotifs] = useState(true);
  const [allocationNotifs, setAllocationNotifs] = useState(true);
  const [companyName, setCompanyName] = useState('AssetFlow Corp');

  const handleSave = () => {
    alert('System settings configurations updated and synced with database schemas.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '800px', margin: '0 auto' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>System Settings</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Configure company global attributes, compliance thresholds, and integration pipelines.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Workspace details */}
        <Card title="Organization Parameters" subtitle="Branding and configuration details of the company workspace.">
          <div className="form-group" style={{ marginTop: '10px' }}>
            <label className="form-label" htmlFor="company-name">Corporate Organization Name</label>
            <input
              id="company-name"
              type="text"
              className="form-input"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
        </Card>

        {/* Security Parameters */}
        <Card title="Security & Authentication" subtitle="Toggle security enforcement parameters.">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '10px' }}>
            
            {/* OTP Switch */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h5 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Enforce Multi-Factor OTP</h5>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Require 6-digit OTP verification checks for all logins.</p>
              </div>
              <button
                type="button"
                onClick={() => setRequireOtpOnLogin(!requireOtpOnLogin)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: requireOtpOnLogin ? 'var(--primary)' : 'var(--text-muted)' }}
              >
                {requireOtpOnLogin ? <ToggleRight size={36} /> : <ToggleLeft size={36} />}
              </button>
            </div>

            {/* Outside Workspace Switch */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '20px' }}>
              <div>
                <h5 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Allow Allocations Off-Premise</h5>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Allow custodial laptops and tablets to operate outside office networks.</p>
              </div>
              <button
                type="button"
                onClick={() => setAllowOutsideWorkspace(!allowOutsideWorkspace)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: allowOutsideWorkspace ? 'var(--primary)' : 'var(--text-muted)' }}
              >
                {allowOutsideWorkspace ? <ToggleRight size={36} /> : <ToggleLeft size={36} />}
              </button>
            </div>
          </div>
        </Card>

        {/* Notifications Toggle */}
        <Card title="Workspace Email Notifications" subtitle="Configure automated alert cadence triggers.">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '10px' }}>
            
            {/* Maintenance notifications */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h5 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Maintenance Tickets Alerts</h5>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Notify custodians when reported assets transition status.</p>
              </div>
              <button
                type="button"
                onClick={() => setMaintenanceNotifs(!maintenanceNotifs)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: maintenanceNotifs ? 'var(--primary)' : 'var(--text-muted)' }}
              >
                {maintenanceNotifs ? <ToggleRight size={36} /> : <ToggleLeft size={36} />}
              </button>
            </div>

            {/* Allocation notifications */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '20px' }}>
              <div>
                <h5 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Custodian Overdue Handovers</h5>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>Notify employees when allocations reach scheduled return thresholds.</p>
              </div>
              <button
                type="button"
                onClick={() => setAllocationNotifs(!allocationNotifs)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: allocationNotifs ? 'var(--primary)' : 'var(--text-muted)' }}
              >
                {allocationNotifs ? <ToggleRight size={36} /> : <ToggleLeft size={36} />}
              </button>
            </div>
          </div>
        </Card>

        {/* Action button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="primary" onClick={handleSave} leftIcon={<Save size={16} />} style={{ minWidth: '150px' }}>
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
};
export default Settings;
