import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { KanbanBoard } from '../../components/common/VisualPlaceholders';
import { PlusCircle, Wrench, AlertTriangle } from 'lucide-react';

export const Maintenance: React.FC = () => {
  const { assets, createMaintenanceTicket } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [assetId, setAssetId] = useState('');
  const [issue, setIssue] = useState('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');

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

      alert('Maintenance repair ticket successfully reported.');
      setIsModalOpen(false);
      setAssetId('');
      setIssue('');
      setPriority('Medium');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Maintenance & Repairs</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>File repair tickets, monitor diagnostics pipelines, and transition hardware statuses.</p>
        </div>
        <Button variant="primary" onClick={() => setIsModalOpen(true)} leftIcon={<PlusCircle size={16} />}>
          Report Issue
        </Button>
      </div>

      {/* Kanban Board Container */}
      <Card title="Diagnostics Kanban Pipeline" subtitle="Drag or click cards to advance statuses through operations channels.">
        <div style={{ marginTop: '16px' }}>
          <KanbanBoard />
        </div>
      </Card>

      {/* Report Issue Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Report Resource Defect"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSubmit}>Log Ticket</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Asset Choice */}
          <div className="form-group">
            <label className="form-label" htmlFor="maintenance-asset">Select Faulty Asset</label>
            <select
              id="maintenance-asset"
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              className="form-input"
              required
              style={{ background: 'var(--sidebar-bg)' }}
            >
              <option value="">Select Asset...</option>
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.sku}) — {a.status}
                </option>
              ))}
            </select>
          </div>

          {/* Priority */}
          <div className="form-group">
            <label className="form-label" htmlFor="maintenance-priority">Urgency Priority</label>
            <select
              id="maintenance-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              className="form-input"
              style={{ background: 'var(--sidebar-bg)' }}
            >
              <option value="Low">Low (General inspections)</option>
              <option value="Medium">Medium (Minor defects, crackling, color issues)</option>
              <option value="High">High (Total loss of function, system failure)</option>
            </select>
          </div>

          {/* Issue Details */}
          <div className="form-group">
            <label className="form-label" htmlFor="maintenance-issue">Describe Defect / Deficiencies</label>
            <textarea
              id="maintenance-issue"
              required
              rows={3}
              placeholder="State clear, diagnostic descriptions of the issue..."
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              className="form-input"
              style={{ resize: 'none' }}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default Maintenance;
