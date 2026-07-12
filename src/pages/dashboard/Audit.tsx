import React, { useState, useEffect } from 'react';
import { useApp, AuditCycle, Asset } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Alert } from '../../components/common/Alert';
import { Modal } from '../../components/common/Modal';
import { ShieldCheck, ClipboardCheck, AlertTriangle, Plus, Check, Search } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const auditCycleSchema = z.object({
  name: z.string().min(2, 'Cycle name must be at least 2 characters.'),
  startDate: z.string().min(1, 'Start date is required.'),
  endDate: z.string().min(1, 'End date is required.'),
}).refine(data => data.endDate >= data.startDate, {
  message: 'End date must be on or after start date.',
  path: ['endDate'],
});

type AuditCycleFormValues = z.infer<typeof auditCycleSchema>;

export const Audit: React.FC = () => {
  const {
    auditCycles,
    assets,
    users,
    createAuditCycle,
    submitAuditRecord,
    getAuditRecords,
  } = useApp();

  const [selectedCycle, setSelectedCycle] = useState<AuditCycle | null>(null);
  const [cycleRecords, setCycleRecords] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Set default selected cycle when data loads
  useEffect(() => {
    if (auditCycles.length > 0 && !selectedCycle) {
      setSelectedCycle(auditCycles[0]);
    }
  }, [auditCycles, selectedCycle]);

  // Fetch records for the selected cycle
  useEffect(() => {
    if (selectedCycle) {
      getAuditRecords(selectedCycle.id).then((recs) => {
        setCycleRecords(recs);
      });
    } else {
      setCycleRecords([]);
    }
  }, [selectedCycle, auditCycles]);

  // React Hook Form for Audit Cycle
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AuditCycleFormValues>({
    resolver: zodResolver(auditCycleSchema),
    defaultValues: {
      name: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    },
  });

  const onSubmit = async (values: AuditCycleFormValues) => {
    try {
      await createAuditCycle({
        name: values.name,
        startDate: values.startDate,
        endDate: values.endDate,
      });
      alert('Audit cycle successfully created.');
      setIsModalOpen(false);
      reset();
    } catch (err: any) {
      alert('Failed to create audit cycle: ' + err.message);
    }
  };

  const handleVerifyAsset = async (assetId: string, status: 'compliant' | 'missing' | 'damaged') => {
    if (!selectedCycle) return;
    try {
      let isFound = true;
      let discrepancy: string | undefined = undefined;
      let conditionNotes = 'Compliant';

      if (status === 'missing') {
        isFound = false;
        discrepancy = 'MISSING';
        conditionNotes = 'Asset not found at designated storage';
      } else if (status === 'damaged') {
        isFound = true;
        discrepancy = 'DAMAGED';
        conditionNotes = 'Asset physically damaged or malfunctioning';
      }

      await submitAuditRecord(selectedCycle.id, {
        assetId,
        isFound,
        conditionNotes,
        discrepancy,
      });

      // Refetch records
      const recs = await getAuditRecords(selectedCycle.id);
      setCycleRecords(recs);
      alert('Asset inspection verified and logged.');
    } catch (err: any) {
      alert('Failed to log verification: ' + err.message);
    }
  };

  // Find verification record for an asset
  const getVerificationRecord = (assetId: string) => {
    return cycleRecords.find((r) => r.asset_id === assetId);
  };

  // Filter discrepancies in the current cycle
  const activeDiscrepancies = cycleRecords.filter((r) => r.discrepancy);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Resource Audits & Compliance</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Configure asset audit cycles, verify physical item integrity, and review compliance logs.</p>
        </div>
        <Button variant="primary" onClick={() => setIsModalOpen(true)} leftIcon={<Plus size={16} />}>
          New Audit Cycle
        </Button>
      </div>

      {/* Main layout row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px', alignItems: 'start' }}>
        
        {/* Left Column: Audit list and verified records */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Audit Cycles Table */}
          <Card title="Corporate Audit Cycles" subtitle="Scheduled and active resource audits in operations.">
            {auditCycles.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No audit cycles registered.
              </div>
            ) : (
              <Table
                columns={[
                  { header: 'Audit Cycle Name', accessor: 'name' },
                  { header: 'Start Date', accessor: 'startDate' },
                  { header: 'End Date', accessor: 'endDate' },
                  {
                    header: 'Compliance Rate',
                    accessor: (row) => row.complianceRate ? `${row.complianceRate}%` : '—',
                  },
                  {
                    header: 'Discrepancies',
                    accessor: (row) => row.discrepanciesCount !== undefined ? (
                      <Badge variant="danger">{row.discrepanciesCount} items</Badge>
                    ) : '—',
                  },
                  {
                    header: 'Status',
                    accessor: (row) => (
                      <Badge variant={row.status === 'Completed' ? 'success' : 'warning'}>
                        {row.status}
                      </Badge>
                    ),
                  },
                ]}
                data={auditCycles}
                onRowClick={(row) => setSelectedCycle(row)}
              />
            )}
          </Card>

          {/* Inspected Verification List */}
          <Card title="Inspected Verification List" subtitle="Results of verified inventory units in current cycle.">
            {cycleRecords.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                No assets verified in this cycle yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {cycleRecords.map((rec) => (
                  <div key={rec.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.04)' }}>
                    <div>
                      <h5 style={{ fontSize: '0.85rem', fontWeight: 600 }}>{rec.sku} ({rec.asset_name})</h5>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Notes: {rec.condition_notes || 'No remarks.'}</p>
                    </div>
                    <Badge variant={rec.discrepancy ? 'danger' : 'success'}>
                      {rec.discrepancy ? `Discrepancy (${rec.discrepancy})` : 'Verified (Compliant)'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Checklist and Discrepancies */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Checklist Placeholder */}
          <Card
            title="Inspection Checklist"
            subtitle={selectedCycle ? `Active Tasks: ${selectedCycle.name}` : 'Select a cycle to view checklists.'}
          >
            {selectedCycle ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
                {assets.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '16px' }}>No assets in inventory to inspect.</p>
                ) : (
                  assets.map((asset) => {
                    const verification = getVerificationRecord(asset.id);
                    return (
                      <div key={asset.id} style={{ padding: '12px', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '8px', background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <h5 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                              {asset.name}
                            </h5>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>SKU: {asset.sku} | Location: {asset.location}</p>
                          </div>
                          {verification && (
                            <Badge variant={verification.discrepancy ? 'danger' : 'success'}>
                              {verification.discrepancy ? verification.discrepancy : 'Ok'}
                            </Badge>
                          )}
                        </div>

                        {!verification ? (
                          <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                            <Button size="sm" variant="primary" onClick={() => handleVerifyAsset(asset.id, 'compliant')} style={{ flex: 1, padding: '4px 8px', fontSize: '0.75rem', background: '#10b981', borderColor: '#10b981' }} leftIcon={<Check size={12} />}>
                              Compliant
                            </Button>
                            <Button size="sm" variant="secondary" onClick={() => handleVerifyAsset(asset.id, 'damaged')} style={{ flex: 1, padding: '4px 8px', fontSize: '0.75rem', color: '#fbbf24' }}>
                              Damaged
                            </Button>
                            <Button size="sm" variant="danger" onClick={() => handleVerifyAsset(asset.id, 'missing')} style={{ flex: 1, padding: '4px 8px', fontSize: '0.75rem' }}>
                              Missing
                            </Button>
                          </div>
                        ) : (
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Verified by Auditor.</p>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            ) : (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '16px' }}>Please select an audit cycle.</p>
            )}
          </Card>

          {/* Discrepancy report placeholder */}
          <Card title="Active Discrepancy Report" subtitle="Outstanding compliance exceptions reported.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {activeDiscrepancies.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem', background: 'rgba(255,255,255,0.01)', borderRadius: '8px' }}>
                  No discrepancies reported in this cycle.
                </div>
              ) : (
                activeDiscrepancies.map((rec) => (
                  <Alert key={rec.id} variant="danger">
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <h5 style={{ fontSize: '0.85rem', fontWeight: 700 }}>{rec.discrepancy} Exception</h5>
                        <p style={{ fontSize: '0.75rem', color: '#f87171', marginTop: '4px' }}>
                          Asset: <strong>{rec.sku} ({rec.asset_name})</strong> is reported with issues: {rec.condition_notes}.
                        </p>
                      </div>
                    </div>
                  </Alert>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* New Audit Cycle Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Schedule New Audit Cycle"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSubmit(onSubmit)} isLoading={isSubmitting}>Schedule Cycle</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div className="form-group">
            <label className="form-label" htmlFor="cycle-name">Cycle Reference Name</label>
            <input
              id="cycle-name"
              type="text"
              placeholder="e.g. Q3 Physical Asset Inventory"
              {...register('name')}
              className="form-input"
            />
            {errors.name && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.name.message}</p>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="start-date">Start Date</label>
              <input
                id="start-date"
                type="date"
                {...register('startDate')}
                className="form-input"
              />
              {errors.startDate && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.startDate.message}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="end-date">End Date</label>
              <input
                id="end-date"
                type="date"
                {...register('endDate')}
                className="form-input"
              />
              {errors.endDate && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.endDate.message}</p>}
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Audit;
