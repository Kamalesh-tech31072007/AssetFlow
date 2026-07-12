import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Alert } from '../../components/common/Alert';
import { AllocationTimeline } from '../../components/common/VisualPlaceholders';
import { ArrowLeft, QrCode, Calendar, ShieldCheck, MapPin, Tag, Wrench, ShieldAlert } from 'lucide-react';

export const AssetDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { assets, users, returnAsset, createMaintenanceTicket } = useApp();
  const navigate = useNavigate();

  const asset = assets.find((a) => a.id === id);

  if (!asset) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
        <ShieldAlert size={48} style={{ color: 'var(--danger)' }} />
        <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Asset Record Not Discovered</h3>
        <p style={{ color: 'var(--text-secondary)' }}>The requested asset log may have been retired or does not exist.</p>
        <Button variant="primary" onClick={() => navigate('/dashboard/assets')}>
          Return to Inventory
        </Button>
      </div>
    );
  }

  const assignedUser = asset.assignedTo ? users.find((u) => u.id === asset.assignedTo) : null;

  const handleReturn = () => {
    if (window.confirm(`Deallocate and return ${asset.name} to general inventory?`)) {
      returnAsset(asset.id);
      alert('Asset returned successfully.');
    }
  };

  const handleReportRepair = () => {
    const issue = prompt('Enter a short description of the hardware defect/issue:');
    if (issue) {
      createMaintenanceTicket({
        assetId: asset.id,
        assetName: asset.name,
        issue,
        priority: 'High',
      });
      alert('Maintenance request logged. Asset status updated.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '900px', margin: '0 auto' }}>
      {/* Back Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard/assets')} style={{ padding: '8px' }}>
          <ArrowLeft size={16} />
        </Button>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Asset Inventory Card</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>System configuration specifications and operations parameters.</p>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        
        {/* Left Specification Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Main Info */}
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
              <div>
                <span style={{ fontSize: '0.8rem', background: 'var(--primary-light)', color: '#c084fc', padding: '4px 10px', borderRadius: '20px', fontWeight: 600 }}>
                  {asset.category}
                </span>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '12px' }}>{asset.name}</h2>
                <code style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px', display: 'block' }}>SKU reference: {asset.sku}</code>
              </div>
              <StatusBadge status={asset.status} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '30px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '24px' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <MapPin size={18} style={{ color: 'var(--primary)' }} />
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Location Storage</span>
                  <p style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: '2px' }}>{asset.location}</p>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '10px' }}>
                <Calendar size={18} style={{ color: 'var(--primary)' }} />
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Procurement Date</span>
                  <p style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: '2px' }}>{asset.purchaseDate}</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <ShieldCheck size={18} style={{ color: 'var(--primary)' }} />
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Accounting Cost</span>
                  <p style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: '2px' }}>${asset.cost.toLocaleString()}</p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <QrCode size={18} style={{ color: 'var(--primary)' }} />
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>QR Tracking Identifier</span>
                  <p style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: '2px' }}>{asset.qrCode}</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Allocation Logs timeline */}
          <Card title="Operational Log Audits" subtitle="Chronological history of custodians, allocations, and repairs.">
            <div style={{ marginTop: '16px' }}>
              <AllocationTimeline assetId={asset.id} />
            </div>
          </Card>
        </div>

        {/* Right Action column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* QR representation card */}
          <Card title="Asset QR Tag" style={{ textAlign: 'center' }}>
            <div style={{ margin: '16px auto', padding: '16px', background: 'white', borderRadius: '12px', width: '150px', height: '150px', display: 'grid', placeContent: 'center', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
              {/* SVG drawing a nice QR representation */}
              <svg viewBox="0 0 100 100" style={{ width: '110px', height: '110px' }}>
                <rect x="0" y="0" width="25" height="25" fill="#0F172A" />
                <rect x="5" y="5" width="15" height="15" fill="white" />
                <rect x="8" y="8" width="9" height="9" fill="#0F172A" />
                
                <rect x="75" y="0" width="25" height="25" fill="#0F172A" />
                <rect x="80" y="5" width="15" height="15" fill="white" />
                <rect x="83" y="8" width="9" height="9" fill="#0F172A" />

                <rect x="0" y="75" width="25" height="25" fill="#0F172A" />
                <rect x="5" y="80" width="15" height="15" fill="white" />
                <rect x="8" y="83" width="9" height="9" fill="#0F172A" />

                <rect x="35" y="35" width="30" height="30" fill="#0F172A" />
                <rect x="40" y="40" width="10" height="10" fill="white" />
                <rect x="55" y="55" width="10" height="10" fill="white" />
                
                <rect x="35" y="10" width="10" height="15" fill="#0F172A" />
                <rect x="10" y="35" width="15" height="10" fill="#0F172A" />
              </svg>
            </div>
            <code style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>ID: {asset.qrCode}</code>
          </Card>

          {/* Custodian details */}
          <Card title="Current Allocation Custodian">
            {asset.status === 'Allocated' && assignedUser ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'grid', placeContent: 'center', fontWeight: 600 }}>
                    {assignedUser.firstName[0]}
                  </div>
                  <div>
                    <h5 style={{ fontSize: '0.9rem', fontWeight: 600 }}>{assignedUser.firstName} {assignedUser.lastName}</h5>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{assignedUser.department}</p>
                  </div>
                </div>
                
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <Button variant="secondary" style={{ width: '100%' }} onClick={handleReturn}>
                    Return to Inventory
                  </Button>
                  <Button variant="ghost" style={{ width: '100%', color: 'var(--text-secondary)' }} onClick={() => navigate('/dashboard/allocations')}>
                    Manage Allocations
                  </Button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <Alert variant="info">
                  Asset is available in inventory. No active custodian assigned.
                </Alert>
                <Button variant="primary" onClick={() => navigate('/dashboard/assets')}>
                  Assign Custodian
                </Button>
              </div>
            )}
          </Card>

          {/* Quick Repair */}
          <Card title="Maintenance Action">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Button variant="secondary" style={{ width: '100%', justifyContent: 'flex-start' }} onClick={handleReportRepair} leftIcon={<Wrench size={16} />}>
                Report Repair Needs
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default AssetDetails;
