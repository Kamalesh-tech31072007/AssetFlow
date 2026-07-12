import React, { useState } from 'react';
import { useApp, MaintenanceTicket } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { KanbanBoard } from '../../components/common/VisualPlaceholders';
import { PlusCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const maintenanceSchema = z.object({
  assetId: z.string().min(1, 'Please select an asset.'),
  priority: z.enum(['Low', 'Medium', 'High']),
  issue: z.string().min(5, 'Issue details must be at least 5 characters.'),
});

type MaintenanceFormValues = z.infer<typeof maintenanceSchema>;

export const Maintenance: React.FC = () => {
  const { assets, createMaintenanceTicket } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MaintenanceFormValues>({
    resolver: zodResolver(maintenanceSchema),
    defaultValues: {
      assetId: '',
      priority: 'Medium',
      issue: '',
    },
  });

  const onSubmit = async (values: MaintenanceFormValues) => {
    const asset = assets.find((a) => a.id === values.assetId);
    if (asset) {
      try {
        await createMaintenanceTicket({
          assetId: asset.id,
          assetName: asset.name,
          issue: values.issue,
          priority: values.priority,
        });

        alert('Maintenance repair ticket successfully reported.');
        setIsModalOpen(false);
        reset();
      } catch (err: any) {
        alert('Failed to report maintenance ticket: ' + err.message);
      }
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
            <Button variant="primary" onClick={handleSubmit(onSubmit)} isLoading={isSubmitting}>Log Ticket</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Asset Choice */}
          <div className="form-group">
            <label className="form-label" htmlFor="maintenance-asset">Select Faulty Asset</label>
            <select
              id="maintenance-asset"
              {...register('assetId')}
              className="form-input"
              style={{ background: 'var(--sidebar-bg)' }}
            >
              <option value="">Select Asset...</option>
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.sku}) — {a.status}
                </option>
              ))}
            </select>
            {errors.assetId && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.assetId.message}</p>}
          </div>

          {/* Priority */}
          <div className="form-group">
            <label className="form-label" htmlFor="maintenance-priority">Urgency Priority</label>
            <select
              id="maintenance-priority"
              {...register('priority')}
              className="form-input"
              style={{ background: 'var(--sidebar-bg)' }}
            >
              <option value="Low">Low (General inspections)</option>
              <option value="Medium">Medium (Minor defects, crackling, color issues)</option>
              <option value="High">High (Total loss of function, system failure)</option>
            </select>
            {errors.priority && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.priority.message}</p>}
          </div>

          {/* Issue Details */}
          <div className="form-group">
            <label className="form-label" htmlFor="maintenance-issue">Describe Defect / Deficiencies</label>
            <textarea
              id="maintenance-issue"
              rows={3}
              placeholder="State clear, diagnostic descriptions of the issue..."
              {...register('issue')}
              className="form-input"
              style={{ resize: 'none' }}
            />
            {errors.issue && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.issue.message}</p>}
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Maintenance;
