import React, { useState } from 'react';
import { useApp, AuditCycle } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Alert } from '../../components/common/Alert';
import { ShieldCheck, CheckSquare, ClipboardCheck, AlertTriangle } from 'lucide-react';

export const Audit: React.FC = () => {
  const { auditCycles } = useApp();
  const [selectedCycle, setSelectedCycle] = useState<AuditCycle | null>(auditCycles[1] || auditCycles[0]);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    chk1: true,
    chk2: false,
    chk3: true,
    chk4: true,
  });

  const handleCheckboxChange = (id: string) => {
    setCheckedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const checklistItems = [
    { id: 'chk1', name: 'Verify laptops serial codes match procurement registry.', desc: 'Check physical labels on back panel.' },
    { id: 'chk2', name: 'Inspect AV conference rooms projector lenses.', desc: 'Confirm no color distortions present.' },
    { id: 'chk3', name: 'Check workstation power cabling setups.', desc: 'Ensure all cables conform to code.' },
    { id: 'chk4', name: 'Scan barcoded office chairs Herman Miller.', desc: 'Locate missing chairs in 3rd floor.' }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Resource Audits & Compliance</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Configure asset audit cycles, verify physical item integrity, and review compliance logs.</p>
      </div>

      {/* Main layout row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px', alignItems: 'start' }}>
        
        {/* Left Column: Audit list and verified records */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Audit Cycles Table */}
          <Card title="Corporate Audit Cycles" subtitle="Scheduled and active resource audits in operations.">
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
          </Card>

          {/* Verification Table */}
          <Card title="Inspected Verification List" subtitle="Results of verified inventory units in current cycle.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.04)' }}>
                <div>
                  <h5 style={{ fontSize: '0.85rem', fontWeight: 600 }}>LAP-MBP3M-001 (MacBook Pro)</h5>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Custodian: Alex Smith</p>
                </div>
                <Badge variant="success">Verified (Compliant)</Badge>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.04)' }}>
                <div>
                  <h5 style={{ fontSize: '0.85rem', fontWeight: 600 }}>FUR-HMA-512 (Aeron Chair)</h5>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Custodian: Sarah Connor</p>
                </div>
                <Badge variant="success">Verified (Compliant)</Badge>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.04)' }}>
                <div>
                  <h5 style={{ fontSize: '0.85rem', fontWeight: 600 }}>AV-CRAV-802 (A/V System)</h5>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Custodian: None (Storage)</p>
                </div>
                <Badge variant="danger">Discrepancy (Damaged)</Badge>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Checklist and Discrepancies */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Checklist Placeholder */}
          <Card
            title="Inspection Checklist"
            subtitle={selectedCycle ? `Active Tasks: ${selectedCycle.name}` : 'Select a cycle to view checklists.'}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
              {checklistItems.map((item) => (
                <div key={item.id} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <label className="checkbox-label" style={{ marginTop: '2px' }} htmlFor={`checklist-${item.id}`}>
                    <input
                      id={`checklist-${item.id}`}
                      type="checkbox"
                      className="checkbox-input"
                      checked={checkedItems[item.id]}
                      onChange={() => handleCheckboxChange(item.id)}
                    />
                  </label>
                  <div>
                    <h5 style={{ fontSize: '0.85rem', fontWeight: 600, color: checkedItems[item.id] ? 'var(--text-secondary)' : 'var(--text-primary)', textDecoration: checkedItems[item.id] ? 'line-through' : 'none' }}>
                      {item.name}
                    </h5>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            
            <Button
              variant="primary"
              style={{ width: '100%', marginTop: '24px' }}
              onClick={() => {
                alert('Verification checklist submitted. Compliance index recalculating.');
              }}
              leftIcon={<ClipboardCheck size={16} />}
            >
              Submit Check Progress
            </Button>
          </Card>

          {/* Discrepancy report placeholder */}
          <Card title="Active Discrepancy Report" subtitle="Outstanding compliance exceptions reported.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Alert variant="danger">
                <div style={{ display: 'flex', gap: '8px' }}>
                  <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <h5 style={{ fontSize: '0.85rem', fontWeight: 700 }}>Projector Display Distortion</h5>
                    <p style={{ fontSize: '0.75rem', color: '#f87171', marginTop: '4px' }}>
                      Reported: <strong>AV-CRAV-802 (A/V System)</strong> is damaged and requires immediate lens diagnostic. Logged as high priority ticket mt-1.
                    </p>
                  </div>
                </div>
              </Alert>

              <Button
                variant="secondary"
                style={{ width: '100%' }}
                onClick={() => alert('Discrepancy mitigation tools are disabled in this skeleton.')}
              >
                Resolve Exception File
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default Audit;
