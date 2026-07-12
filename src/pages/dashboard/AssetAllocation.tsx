import React, { useMemo, useState } from 'react';
import { useApp, Allocation } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { Alert } from '../../components/common/Alert';
import { ArrowLeftRight, RotateCcw, Eye, Upload, FileText } from 'lucide-react';

export const AssetAllocation: React.FC = () => {
  const { allocations, transferRequests, requestTransfer, returnAsset, currentUser, users } = useApp();

  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const [selectedAllocation, setSelectedAllocation] = useState<Allocation | null>(null);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [transferAssetId, setTransferAssetId] = useState('');
  const [transferToUserId, setTransferToUserId] = useState('');
  const [returnReason, setReturnReason] = useState('');
  const [conditionNotes, setConditionNotes] = useState('');

  const myAssets = useMemo(() => allocations.filter((allocation) => allocation.userId === currentUser?.id), [allocations, currentUser?.id]);
  const myTransferRequests = useMemo(() => transferRequests.filter((request) => request.fromUserId === currentUser?.id), [transferRequests, currentUser?.id]);

  const handleReturnClick = (allocation: Allocation) => {
    setSelectedAllocation(allocation);
    setIsReturnOpen(true);
  };

  const handleConfirmReturn = () => {
    if (selectedAllocation) {
      returnAsset(selectedAllocation.assetId);
      setIsReturnOpen(false);
      setSelectedAllocation(null);
      setReturnReason('');
      setConditionNotes('');
      alert('Return request submitted and asset status updated.');
    }
  };

  const handleTransferSubmit = () => {
    if (transferAssetId && transferToUserId) {
      requestTransfer(transferAssetId, transferToUserId);
      setIsTransferModalOpen(false);
      setTransferAssetId('');
      setTransferToUserId('');
      alert('Transfer request submitted successfully.');
    } else {
      alert('Please select both the asset and the recipient.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>My Assets</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>View your assigned assets, request transfers, and submit return requests.</p>
      </div>

      <Card title="Assigned Assets" subtitle="Only your allocated equipment is shown here." headerAction={<Button variant="primary" size="sm" onClick={() => setIsTransferModalOpen(true)} leftIcon={<ArrowLeftRight size={14} />}>Request Transfer</Button>}>
        <Table
          columns={[
            { header: 'Asset Tag', accessor: 'assetId' },
            { header: 'Asset Name', accessor: 'assetName' },
            { header: 'Category', accessor: (row) => <span style={{ color: 'var(--text-secondary)' }}>{row.assetName.includes('MacBook') ? 'Laptops' : 'Equipment'}</span> },
            { header: 'Allocation Date', accessor: 'allocatedDate' },
            { header: 'Expected Return Date', accessor: 'dueDate' },
            { header: 'Status', accessor: (row) => <StatusBadge status={row.status} /> },
            {
              header: 'Actions',
              accessor: (row) => (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <Button variant="ghost" size="sm" leftIcon={<Eye size={14} />}>View Details</Button>
                  <Button variant="secondary" size="sm" onClick={() => setIsTransferModalOpen(true)} leftIcon={<ArrowLeftRight size={14} />}>Request Transfer</Button>
                  {row.status === 'Active' && (
                    <Button variant="secondary" size="sm" onClick={() => handleReturnClick(row)} leftIcon={<RotateCcw size={14} />}>Request Return</Button>
                  )}
                </div>
              ),
            },
          ]}
          data={myAssets}
          emptyMessage="No assets are currently assigned to your profile."
        />
      </Card>

      <Card title="Transfer Request History" subtitle="Track your transfer submission workflow.">
        <Table
          columns={[
            { header: 'Asset', accessor: 'assetName' },
            { header: 'Recipient', accessor: 'toUserName' },
            { header: 'Requested On', accessor: 'requestDate' },
            { header: 'Status', accessor: (row) => <StatusBadge status={row.status} /> },
          ]}
          data={myTransferRequests}
          emptyMessage="You have not submitted any transfer requests yet."
        />
      </Card>

      <Modal isOpen={isReturnOpen} onClose={() => setIsReturnOpen(false)} title="Request Asset Return" footer={<><Button variant="secondary" onClick={() => setIsReturnOpen(false)}>Cancel</Button><Button variant="primary" onClick={handleConfirmReturn}>Submit Request</Button></>}>
        {selectedAllocation && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Alert variant="warning">This request will mark your return request as pending until the asset is received.</Alert>
            <div className="form-group">
              <label className="form-label" htmlFor="return-reason">Return Reason</label>
              <textarea id="return-reason" className="form-input" rows={3} value={returnReason} onChange={(e) => setReturnReason(e.target.value)} placeholder="Describe why you are returning the asset." style={{ resize: 'none' }} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="condition-notes">Condition Notes</label>
              <textarea id="condition-notes" className="form-input" rows={3} value={conditionNotes} onChange={(e) => setConditionNotes(e.target.value)} placeholder="Mention any visible wear or issues." style={{ resize: 'none' }} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="return-upload">Optional Image Upload</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 14px', border: '1px dashed rgba(255,255,255,0.12)', borderRadius: '8px', color: 'var(--text-secondary)' }}>
                <Upload size={16} />
                <span>Upload proof of condition</span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              <FileText size={14} />
              <span>Status: Pending</span>
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={isTransferModalOpen} onClose={() => setIsTransferModalOpen(false)} title="Request Asset Transfer" footer={<><Button variant="secondary" onClick={() => setIsTransferModalOpen(false)}>Cancel</Button><Button variant="primary" onClick={handleTransferSubmit}>Submit Request</Button></>}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="transfer-asset">Select Your Asset</label>
            <select id="transfer-asset" className="form-input" value={transferAssetId} onChange={(e) => setTransferAssetId(e.target.value)} style={{ background: 'var(--sidebar-bg)' }}>
              <option value="">Select Asset...</option>
              {myAssets.filter((allocation) => allocation.status === 'Active').map((allocation) => (
                <option key={allocation.assetId} value={allocation.assetId}>{allocation.assetName}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="transfer-to">Transfer To</label>
            <select id="transfer-to" className="form-input" value={transferToUserId} onChange={(e) => setTransferToUserId(e.target.value)} style={{ background: 'var(--sidebar-bg)' }}>
              <option value="">Choose Employee...</option>
              {users.filter((user) => user.id !== currentUser?.id).map((user) => (
                <option key={user.id} value={user.id}>{user.firstName} {user.lastName} ({user.role})</option>
              ))}
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
};
export default AssetAllocation;
