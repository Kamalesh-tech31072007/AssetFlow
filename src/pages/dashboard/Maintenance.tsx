import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { KanbanBoard } from '../../components/common/VisualPlaceholders';
import { PlusCircle, Upload } from 'lucide-react';

export const Maintenance: React.FC = () => {
  const { assets, createMaintenanceTicket, maintenanceTickets, currentUser } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [assetId, setAssetId] = useState('');
  const [issue, setIssue] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');

  const myTickets = useMemo(() => maintenanceTickets.filter((ticket) => ticket.assetName.includes(currentUser?.firstName || '')), [maintenanceTickets, currentUser?.firstName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetId || !issue) {
      alert('Please fill out all fields.');
      return;
    }

    const asset = assets.find((a) => a.id === assetId);
    if (asset) {
      createMaintenanceTicket({
        assetId: asset.id,
        assetName: asset.name,
        issue,
        priority,
      });

      alert('Maintenance request submitted successfully.');
      setIsModalOpen(false);
      setAssetId('');
      setIssue('');
      setPriority('Medium');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Maintenance</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Create maintenance requests and track progress without changing the status yourself.</p>
        </div>
        <Button variant="primary" onClick={() => setIsModalOpen(true)} leftIcon={<PlusCircle size={16} />}>
          Report Issue
        </Button>
      </div>

      <Card title="Maintenance Workflow" subtitle="Statuses remain read-only for employees. They move automatically as work progresses.">
        <div style={{ marginTop: '16px' }}>
          <KanbanBoard />
        </div>
      </Card>

      <Card title="Your Maintenance Requests" subtitle="Recent requests tied to your assigned assets.">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {myTickets.length === 0 ? (
            <div style={{ padding: '24px', border: '1px dashed rgba(255,255,255,0.08)', borderRadius: '8px', color: 'var(--text-secondary)' }}>No maintenance requests found for your profile.</div>
          ) : (
            myTickets.map((ticket) => (
              <div key={ticket.id} style={{ padding: '14px 16px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                  <strong>{ticket.assetName}</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{ticket.status}</span>
                </div>
                <p style={{ marginTop: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{ticket.issue}</p>
              </div>
            ))
          )}
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Report Resource Defect" footer={<><Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button><Button variant="primary" onClick={handleSubmit}>Submit Request</Button></>}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="maintenance-asset">Select Asset</label>
            <select id="maintenance-asset" value={assetId} onChange={(e) => setAssetId(e.target.value)} className="form-input" required style={{ background: 'var(--sidebar-bg)' }}>
              <option value="">Select Asset...</option>
              {assets.map((asset) => (
                <option key={asset.id} value={asset.id}>{asset.name} ({asset.sku}) — {asset.status}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="maintenance-priority">Priority</label>
            <select id="maintenance-priority" value={priority} onChange={(e) => setPriority(e.target.value as 'Low' | 'Medium' | 'High')} className="form-input" style={{ background: 'var(--sidebar-bg)' }}>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="maintenance-issue">Issue Description</label>
            <textarea id="maintenance-issue" required rows={3} placeholder="Describe the problem clearly..." value={issue} onChange={(e) => setIssue(e.target.value)} className="form-input" style={{ resize: 'none' }} />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="maintenance-upload">Upload Photo</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 14px', border: '1px dashed rgba(255,255,255,0.12)', borderRadius: '8px', color: 'var(--text-secondary)' }}>
              <Upload size={16} />
              <span>Attach a reference image</span>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default Maintenance;
