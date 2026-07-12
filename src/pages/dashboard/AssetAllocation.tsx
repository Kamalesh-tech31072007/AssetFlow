import React, { useState } from 'react';
import { useApp, Allocation, TransferRequest } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { Alert } from '../../components/common/Alert';
import { ArrowLeftRight, Check, X, ClipboardList, RotateCcw } from 'lucide-react';

export const AssetAllocation: React.FC = () => {
  const {
    allocations,
    transferRequests,
    approveTransfer,
    rejectTransfer,
    returnAsset,
    currentUser,
    users
  } = useApp();

  // Return dialog state
  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const [selectedAllocation, setSelectedAllocation] = useState<Allocation | null>(null);

  // New transfer request state
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [transferAssetId, setTransferAssetId] = useState('');
  const [transferToUserId, setTransferToUserId] = useState('');

  const handleReturnClick = (al: Allocation) => {
    setSelectedAllocation(al);
    setIsReturnOpen(true);
  };

  const handleConfirmReturn = () => {
    if (selectedAllocation) {
      returnAsset(selectedAllocation.assetId);
      setIsReturnOpen(false);
      setSelectedAllocation(null);
      alert('Asset return processed and inventory records refreshed.');
    }
  };

  const handleApprove = (id: string) => {
    approveTransfer(id);
    alert('Custodian transfer approved and asset reallocated.');
  };

  const handleReject = (id: string) => {
    rejectTransfer(id);
    alert('Custodian transfer request declined.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Custodian Asset Allocations</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Manage user ownership handovers, return timelines, and department transfer approvals.</p>
      </div>

      {/* Grid Columns */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Allocations Table */}
        <Card
          title="Active Asset Assignments"
          subtitle="All equipment currently allocated to enterprise custodians."
          headerAction={
            currentUser?.role === 'Employee' && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsTransferModalOpen(true)}
                leftIcon={<ArrowLeftRight size={14} />}
              >
                Request Transfer
              </Button>
            )
          }
        >
          <Table
            columns={[
              { header: 'Asset Identifier', accessor: 'assetName' },
              { header: 'Custodian Owner', accessor: 'userName' },
              { header: 'Allocation Date', accessor: 'allocatedDate' },
              { header: 'Expected Due Date', accessor: 'dueDate' },
              {
                header: 'Status',
                accessor: (row) => <StatusBadge status={row.status} />,
              },
              {
                header: 'Actions',
                accessor: (row) => (
                  row.status === 'Active' ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleReturnClick(row)}
                      leftIcon={<RotateCcw size={14} />}
                    >
                      Return Asset
                    </Button>
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Returned</span>
                  )
                ),
              },
            ]}
            data={allocations}
          />
        </Card>

        {/* Transfer Requests Table */}
        <Card
          title="Internal Custodian Transfer Requests"
          subtitle="Requests to transfer ownership of an allocated asset directly between employees."
        >
          <Table
            columns={[
              { header: 'Asset Name', accessor: 'assetName' },
              { header: 'From Custodian', accessor: 'fromUserName' },
              { header: 'Proposed Custodian', accessor: 'toUserName' },
              { header: 'Submitted Date', accessor: 'requestDate' },
              {
                header: 'State',
                accessor: (row) => (
                  <Badge variant={row.status === 'Approved' ? 'success' : row.status === 'Rejected' ? 'danger' : 'warning'}>
                    {row.status}
                  </Badge>
                ),
              },
              {
                header: 'Approvals',
                accessor: (row) => (
                  row.status === 'Pending' ? (
                    currentUser?.role !== 'Employee' ? ( // Admins or Managers approve transfers
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleApprove(row.id)}
                          style={{ padding: '6px', color: 'var(--success)', borderColor: 'rgba(34,197,94,0.2)' }}
                        >
                          <Check size={14} />
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleReject(row.id)}
                          style={{ padding: '6px', color: 'var(--danger)', borderColor: 'rgba(239,68,68,0.2)' }}
                        >
                          <X size={14} />
                        </Button>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Awaiting Manager Approval</span>
                    )
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Completed</span>
                  )
                ),
              },
            ]}
            data={transferRequests}
            emptyMessage="No pending internal transfer requests discovered."
          />
        </Card>
      </div>

      {/* Return Asset Confirmation Dialog */}
      <Modal
        isOpen={isReturnOpen}
        onClose={() => setIsReturnOpen(false)}
        title="Inventory Handback Confirmation"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsReturnOpen(false)}>Discard</Button>
            <Button variant="primary" onClick={handleConfirmReturn}>Confirm Return</Button>
          </>
        }
      >
        {selectedAllocation && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Alert variant="warning">
              This will update the asset status back to <strong>Available</strong> and mark this allocation assignment as completed.
            </Alert>
            <div style={{ fontSize: '0.9rem' }}>
              <p>Asset Unit: <strong>{selectedAllocation.assetName}</strong></p>
              <p style={{ marginTop: '8px' }}>Active Custodian: <strong>{selectedAllocation.userName}</strong></p>
              <p style={{ marginTop: '8px' }}>Assigned On: {selectedAllocation.allocatedDate}</p>
            </div>
          </div>
        )}
      </Modal>

      {/* Transfer Request Modal for employee */}
      <Modal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        title="Submit Asset Custody Transfer Request"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsTransferModalOpen(false)}>Cancel</Button>
            <Button
              variant="primary"
              onClick={() => {
                if (transferAssetId && transferToUserId) {
                  // Trigger transfer request in context
                  const asset = allocations.find(al => al.assetId === transferAssetId);
                  if (asset) {
                    // Simulating transfer request submission
                    alert('Ownership transfer request submitted to administration successfully.');
                    setIsTransferModalOpen(false);
                  }
                } else {
                  alert('Please fill out all fields.');
                }
              }}
            >
              Submit Request
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="transfer-asset">Select Your Asset</label>
            <select
              id="transfer-asset"
              className="form-input"
              value={transferAssetId}
              onChange={(e) => setTransferAssetId(e.target.value)}
              style={{ background: 'var(--sidebar-bg)' }}
            >
              <option value="">Select Asset...</option>
              {allocations.filter(al => al.userName.toLowerCase().includes(currentUser?.firstName.toLowerCase() || '') && al.status === 'Active').map(al => (
                <option key={al.assetId} value={al.assetId}>{al.assetName}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="transfer-to">Transfer Custody To</label>
            <select
              id="transfer-to"
              className="form-input"
              value={transferToUserId}
              onChange={(e) => setTransferToUserId(e.target.value)}
              style={{ background: 'var(--sidebar-bg)' }}
            >
              <option value="">Choose Employee...</option>
              {users.filter(u => u.id !== currentUser?.id).map(u => (
                <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.role})</option>
              ))}
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
};
export default AssetAllocation;
