import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp, Asset, User } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { SearchBar } from '../../components/common/SearchBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Drawer } from '../../components/common/Drawer';
import { Badge } from '../../components/common/Badge';
import { Alert } from '../../components/common/Alert';
import { AllocationTimeline } from '../../components/common/VisualPlaceholders';
import { PlusCircle, QrCode, FileSpreadsheet, Eye, ArrowRight } from 'lucide-react';

export const AssetDirectory: React.FC = () => {
  const { assets, users, allocateAsset, returnAsset } = useApp();
  const navigate = useNavigate();
  
  const [searchVal, setSearchVal] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Drawer & Allocation States
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  
  const [isAllocating, setIsAllocating] = useState(false);
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('');

  // Filtering Logic
  const categories = ['All', ...new Set(assets.map((a) => a.category))];
  
  const filteredAssets = assets.filter((a) => {
    const matchesSearch = a.name.toLowerCase().includes(searchVal.toLowerCase()) || a.sku.toLowerCase().includes(searchVal.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || a.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleRowClick = (asset: Asset) => {
    setSelectedAsset(asset);
    setIsDrawerOpen(true);
    setIsAllocating(false);
    setAssigneeId('');
    setDueDate('');
  };

  const handleAllocateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedAsset && assigneeId && dueDate) {
      allocateAsset(selectedAsset.id, assigneeId, dueDate);
      alert(`Asset successfully assigned to user.`);
      // Update drawer state to reflect allocation
      const updatedAsset = assets.find(a => a.id === selectedAsset.id);
      if (updatedAsset) setSelectedAsset(updatedAsset);
      setIsAllocating(false);
    }
  };

  const handleReturnAsset = () => {
    if (selectedAsset && window.confirm('Confirm returning this asset back to general inventory?')) {
      returnAsset(selectedAsset.id);
      const updatedAsset = assets.find(a => a.id === selectedAsset.id);
      if (updatedAsset) setSelectedAsset(updatedAsset);
      alert('Asset returned successfully.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Corporate Asset Directory</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Audited listing of hardware configurations, allocations, and operations.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Button variant="secondary" onClick={() => alert('Excel export feature is currently a mockup.')} leftIcon={<FileSpreadsheet size={16} />}>
            Export Inventory
          </Button>
          <Button variant="primary" onClick={() => navigate('/dashboard/assets/register')} leftIcon={<PlusCircle size={16} />}>
            Register Asset
          </Button>
        </div>
      </div>

      {/* Toolbar Filter Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <SearchBar
          value={searchVal}
          onChange={setSearchVal}
          placeholder="Filter by name or SKU..."
        />
        
        {/* Category Filters */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto' }}>
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {/* Directory Data Grid */}
      <Card>
        <Table
          columns={[
            {
              header: 'Asset Name',
              accessor: (row) => (
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{row.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{row.category}</div>
                </div>
              ),
            },
            {
              header: 'SKU / Code',
              accessor: (row) => <code style={{ fontSize: '0.85rem', color: '#c084fc' }}>{row.sku}</code>,
            },
            {
              header: 'Location',
              accessor: 'location',
            },
            {
              header: 'Market Cost',
              accessor: (row) => `$${row.cost.toLocaleString()}`,
            },
            {
              header: 'Status',
              accessor: (row) => <StatusBadge status={row.status} />,
            },
            {
              header: 'QR',
              accessor: (row) => (
                <QrCode
                  size={16}
                  style={{ color: 'var(--text-secondary)', cursor: 'pointer' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    alert(`QR Code reference ID: ${row.qrCode}`);
                  }}
                />
              ),
            },
          ]}
          data={filteredAssets}
          onRowClick={handleRowClick}
        />
      </Card>

      {/* DETAILS DRAWER */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title="Asset Specification Details"
        footer={
          <div style={{ display: 'flex', width: '100%', gap: '12px' }}>
            <Button variant="secondary" onClick={() => setIsDrawerOpen(false)} style={{ flex: 1 }}>Close Drawer</Button>
            <Button
              variant="primary"
              onClick={() => {
                setIsDrawerOpen(false);
                navigate(`/dashboard/assets/${selectedAsset?.id}`);
              }}
              rightIcon={<ArrowRight size={16} />}
              style={{ flex: 1 }}
            >
              Full Page Detail
            </Button>
          </div>
        }
      >
        {selectedAsset && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Top overview card */}
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', display: 'grid', placeContent: 'center' }}>
                <QrCode size={24} style={{ color: 'var(--primary)' }} />
              </div>
              <div>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{selectedAsset.name}</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Reference: {selectedAsset.sku}</p>
              </div>
            </div>

            {/* Spec grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.85rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Location Gutter:</span>
                <p style={{ fontWeight: 600, marginTop: '2px' }}>{selectedAsset.location}</p>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Asset Class:</span>
                <p style={{ fontWeight: 600, marginTop: '2px' }}>{selectedAsset.category}</p>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Purchase Value:</span>
                <p style={{ fontWeight: 600, marginTop: '2px' }}>${selectedAsset.cost.toLocaleString()}</p>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Operations Status:</span>
                <div style={{ marginTop: '2px' }}><StatusBadge status={selectedAsset.status} /></div>
              </div>
            </div>

            {/* Allocation state */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
              <h5 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '12px' }}>Custodian Overrides</h5>
              
              {selectedAsset.status === 'Allocated' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <Alert variant="success">
                    Currently allocated to:{' '}
                    <strong>
                      {users.find((u) => u.id === selectedAsset.assignedTo)?.firstName}{' '}
                      {users.find((u) => u.id === selectedAsset.assignedTo)?.lastName}
                    </strong>
                  </Alert>
                  <Button variant="danger" size="sm" onClick={handleReturnAsset}>
                    Deallocate & Return Asset
                  </Button>
                </div>
              ) : selectedAsset.status === 'Available' ? (
                !isAllocating ? (
                  <Button variant="primary" size="sm" onClick={() => setIsAllocating(true)}>
                    Allocate to Custodian
                  </Button>
                ) : (
                  <form onSubmit={handleAllocateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="assignee-select">Assign to Employee</label>
                      <select
                        id="assignee-select"
                        value={assigneeId}
                        onChange={(e) => setAssigneeId(e.target.value)}
                        className="form-input"
                        required
                        style={{ background: 'var(--sidebar-bg)' }}
                      >
                        <option value="">Choose Employee...</option>
                        {users.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.firstName} {u.lastName} ({u.role})
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label className="form-label" htmlFor="due-date">Due Return Date</label>
                      <input
                        id="due-date"
                        type="date"
                        required
                        className="form-input"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                      />
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Button variant="secondary" size="sm" type="button" onClick={() => setIsAllocating(false)} style={{ flex: 1 }}>
                        Cancel
                      </Button>
                      <Button variant="primary" size="sm" type="submit" style={{ flex: 1 }}>
                        Confirm Assign
                      </Button>
                    </div>
                  </form>
                )
              ) : (
                <Alert variant="warning">
                  Asset is currently {selectedAsset.status}. Deallocations and assignments are suspended.
                </Alert>
              )}
            </div>

            {/* History logs timeline */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
              <h5 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '16px' }}>Allocation History Logs</h5>
              <AllocationTimeline assetId={selectedAsset.id} />
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
};
export default AssetDirectory;
