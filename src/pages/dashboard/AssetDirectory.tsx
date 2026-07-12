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
import { PlusCircle, QrCode, FileSpreadsheet, Eye } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const allocationSchema = z.object({
  assigneeId: z.string().min(1, 'Please select an employee.'),
  dueDate: z.string().min(1, 'Please specify a return due date.'),
});

type AllocationFormValues = z.infer<typeof allocationSchema>;

export const AssetDirectory: React.FC = () => {
  const { assets, users, allocateAsset, returnAsset } = useApp();
  const navigate = useNavigate();

  const [searchVal, setSearchVal] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Drawer States
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isAllocating, setIsAllocating] = useState(false);

  // React Hook Form for Allocation
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AllocationFormValues>({
    resolver: zodResolver(allocationSchema),
    defaultValues: {
      assigneeId: '',
      dueDate: '',
    },
  });

  // Filtering Logic
  const categories = ['All', ...new Set(assets.map((a) => a.category))];

  const filteredAssets = assets.filter((a) => {
    const matchesSearch =
      a.name.toLowerCase().includes(searchVal.toLowerCase()) || a.sku.toLowerCase().includes(searchVal.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || a.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleRowClick = (asset: Asset) => {
    setSelectedAsset(asset);
    setIsDrawerOpen(true);
    setIsAllocating(false);
    reset({
      assigneeId: '',
      dueDate: '',
    });
  };

  const handleAllocateSubmit = async (values: AllocationFormValues) => {
    if (selectedAsset) {
      try {
        await allocateAsset(selectedAsset.id, values.assigneeId, values.dueDate);
        alert(`Asset successfully assigned to user.`);
        
        // Refresh local drawer state
        const updatedAsset = assets.find((a) => a.id === selectedAsset.id);
        if (updatedAsset) setSelectedAsset(updatedAsset);
        setIsAllocating(false);
        reset();
      } catch (err: any) {
        alert('Failed to allocate asset: ' + err.message);
      }
    }
  };

  const handleReturnAsset = async () => {
    if (selectedAsset && window.confirm('Confirm returning this asset back to general inventory?')) {
      try {
        await returnAsset(selectedAsset.id);
        const updatedAsset = assets.find((a) => a.id === selectedAsset.id);
        if (updatedAsset) setSelectedAsset(updatedAsset);
        alert('Asset returned successfully.');
      } catch (err: any) {
        alert('Failed to return asset: ' + err.message);
      }
    }
  };

  const handleExportCSV = () => {
    if (assets.length === 0) {
      alert('No assets registered to export.');
      return;
    }
    const headers = ['ID', 'Asset Name', 'Category', 'SKU', 'Status', 'Location', 'Procurement Date', 'Cost (USD)'];
    const rows = assets.map((a) => [
      a.id,
      `"${a.name.replace(/"/g, '""')}"`,
      a.category,
      a.sku,
      a.status,
      `"${a.location.replace(/"/g, '""')}"`,
      a.purchaseDate,
      a.cost,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `assetflow_inventory_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
          <Button variant="secondary" onClick={handleExportCSV} leftIcon={<FileSpreadsheet size={16} />}>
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

      {/* Main List Table */}
      <Card title="Active Hardware Inventory" subtitle="List of equipment configured in local departments.">
        {filteredAssets.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No assets registered.
          </div>
        ) : (
          <Table
            columns={[
              { header: 'Asset SKU Code', accessor: (row) => <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{row.sku}</span> },
              { header: 'Asset Reference Name', accessor: 'name' },
              { header: 'Catalog Category', accessor: 'category' },
              { header: 'Location Gutter', accessor: 'location' },
              {
                header: 'Operations Status',
                accessor: (row) => <StatusBadge status={row.status} />,
              },
              {
                header: 'Custodian Action',
                accessor: (row) => (
                  <Button variant="ghost" size="sm" onClick={() => handleRowClick(row)}>
                    Manage Asset
                  </Button>
                ),
              },
            ]}
            data={filteredAssets}
          />
        )}
      </Card>

      {/* Details/Allocation Side Drawer */}
      <Drawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} title="Equipment custody operations">
        {selectedAsset && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '20px 0' }}>
            {/* Asset Header Info */}
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', display: 'grid', placeContent: 'center', color: 'var(--primary)' }}>
                <QrCode size={24} />
              </div>
              <div>
                <h4 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{selectedAsset.name}</h4>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{selectedAsset.sku}</span>
              </div>
            </div>

            {/* Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.85rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Location Area:</span>
                <p style={{ fontWeight: 600, marginTop: '2px' }}>{selectedAsset.location}</p>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Asset Category:</span>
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
                  <form onSubmit={handleSubmit(handleAllocateSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="assignee-select">Assign to Employee</label>
                      <select
                        id="assignee-select"
                        {...register('assigneeId')}
                        className="form-input"
                        style={{ background: 'var(--sidebar-bg)' }}
                      >
                        <option value="">Choose Employee...</option>
                        {users.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.firstName} {u.lastName} ({u.role})
                          </option>
                        ))}
                      </select>
                      {errors.assigneeId && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.assigneeId.message}</p>}
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="due-date">Due Return Date</label>
                      <input
                        id="due-date"
                        type="date"
                        {...register('dueDate')}
                        className="form-input"
                      />
                      {errors.dueDate && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.dueDate.message}</p>}
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Button variant="secondary" size="sm" type="button" onClick={() => setIsAllocating(false)} style={{ flex: 1 }}>
                        Cancel
                      </Button>
                      <Button variant="primary" size="sm" type="submit" isLoading={isSubmitting} style={{ flex: 1 }}>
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
