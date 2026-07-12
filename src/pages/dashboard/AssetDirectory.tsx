import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp, Asset } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { SearchBar } from '../../components/common/SearchBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Drawer } from '../../components/common/Drawer';
import { Alert } from '../../components/common/Alert';
import { Modal } from '../../components/common/Modal';
import { AllocationTimeline } from '../../components/common/VisualPlaceholders';
import { PlusCircle, QrCode, FileSpreadsheet, Building, Tag } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const categorySchema = z.object({
  name: z.string().min(2, 'Category name must be at least 2 characters.'),
  description: z.string().optional(),
  skuPrefix: z.string().optional(),
  totalUnits: z.number().int().min(0).optional(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

export const AssetDirectory: React.FC = () => {
  const { assets, allocations, categories, createCategory } = useApp();
  const navigate = useNavigate();

  const [searchVal, setSearchVal] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isCreateCategoryOpen, setIsCreateCategoryOpen] = useState(false);

  const {
    register: registerCat,
    handleSubmit: handleCatSubmit,
    reset: resetCat,
    formState: { errors: catErrors, isSubmitting: isSubmittingCat },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
      description: '',
      skuPrefix: '',
      totalUnits: 0,
    },
  });

  const getActiveDeptAllocation = (categoryId?: string) =>
    allocations.find((al) => al.categoryId === categoryId && al.status === 'Active');

  const categoryNames = ['All', ...Array.from(new Set(assets.map((a) => a.category)))];

  const filteredAssets = assets.filter((a) => {
    const matchSearch =
      a.name.toLowerCase().includes(searchVal.toLowerCase()) ||
      a.sku.toLowerCase().includes(searchVal.toLowerCase());
    const matchCat = selectedCategory === 'All' || a.category === selectedCategory;
    return matchSearch && matchCat;
  });

  const totalCategoryUnits = categories.reduce((sum, cat) => sum + (Number(cat.totalUnits) || 0), 0);
  const totalAvailableUnits = categories.reduce((sum, cat) => sum + (Number(cat.availableCount) || 0), 0);
  const totalAllocatedUnits = categories.reduce((sum, cat) => sum + (Number(cat.allocatedUnits) || 0), 0);

  const handleRowClick = (asset: Asset) => {
    setSelectedAsset(asset);
    setIsDrawerOpen(true);
  };

  const handleExportCSV = () => {
    if (assets.length === 0) {
      alert('No assets registered to export.');
      return;
    }
    const headers = ['ID', 'Asset Name', 'Category', 'SKU', 'Status', 'Location', 'Procurement Date', 'Cost (USD)', 'Dept Allocated'];
    const rows = assets.map((a) => [
      a.id,
      `"${a.name.replace(/"/g, '""')}"`,
      a.category,
      a.sku,
      a.status,
      `"${a.location.replace(/"/g, '""')}"`,
      a.purchaseDate,
      a.cost,
      a.allocatedDeptName || 'N/A',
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

  const onCreateCategorySubmit = async (values: CategoryFormValues) => {
    await createCategory({
      name: values.name,
      description: values.description,
      skuPrefix: values.skuPrefix || undefined,
      totalUnits: values.totalUnits || undefined,
    });
    setIsCreateCategoryOpen(false);
    resetCat();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Corporate Asset Directory</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
            Audited listing of all hardware assets, their statuses, and department allocations.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Button variant="secondary" onClick={() => setIsCreateCategoryOpen(true)} leftIcon={<Tag size={16} />}>
            Create Category
          </Button>
          <Button variant="secondary" onClick={handleExportCSV} leftIcon={<FileSpreadsheet size={16} />}>
            Export Inventory
          </Button>
          <Button variant="primary" onClick={() => navigate('/dashboard/assets/register')} leftIcon={<PlusCircle size={16} />}>
            Register Asset
          </Button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
        <span>Categories: {categories.length}</span>
        <span>Total Units: {totalCategoryUnits}</span>
        <span>Available: {totalAvailableUnits}</span>
        <span>Allocated: {totalAllocatedUnits}</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <SearchBar
          value={searchVal}
          onChange={setSearchVal}
          placeholder="Filter by name or SKU..."
        />

        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto' }}>
          {categoryNames.map((cat) => (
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

      <Card title="Active Hardware Inventory" subtitle="List of all registered assets with allocation status.">
        {filteredAssets.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No assets registered.
          </div>
        ) : (
          <Table
            columns={[
              { header: 'SKU Code', accessor: (row) => <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>{row.sku}</span> },
              { header: 'Asset Name', accessor: 'name' },
              { header: 'Category', accessor: 'category' },
              { header: 'Location', accessor: 'location' },
              {
                header: 'Department',
                accessor: (row) =>
                  row.allocatedDeptName
                    ? <span style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.8rem' }}>{row.allocatedDeptName}</span>
                    : <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>—</span>,
              },
              {
                header: 'Status',
                accessor: (row) => <StatusBadge status={row.status} />,
              },
              {
                header: 'Actions',
                accessor: (row) => (
                  <Button variant="ghost" size="sm" onClick={() => handleRowClick(row)}>
                    View Details
                  </Button>
                ),
              },
            ]}
            data={filteredAssets}
          />
        )}
      </Card>

      <Drawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} title="Asset Details">
        {selectedAsset && (() => {
          const activeAlloc = getActiveDeptAllocation(selectedAsset.categoryId);
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '20px 0' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', display: 'grid', placeContent: 'center', color: 'var(--primary)' }}>
                  <QrCode size={24} />
                </div>
                <div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{selectedAsset.name}</h4>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{selectedAsset.sku}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.85rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Location:</span>
                  <p style={{ fontWeight: 600, marginTop: '2px' }}>{selectedAsset.location || '—'}</p>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Category:</span>
                  <p style={{ fontWeight: 600, marginTop: '2px' }}>{selectedAsset.category}</p>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Purchase Value:</span>
                  <p style={{ fontWeight: 600, marginTop: '2px' }}>${selectedAsset.cost.toLocaleString()}</p>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Purchase Date:</span>
                  <p style={{ fontWeight: 600, marginTop: '2px' }}>{selectedAsset.purchaseDate || '—'}</p>
                </div>
                {selectedAsset.vendor && (
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Vendor:</span>
                    <p style={{ fontWeight: 600, marginTop: '2px' }}>{selectedAsset.vendor}</p>
                  </div>
                )}
                {selectedAsset.warrantyExpiry && (
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Warranty Expiry:</span>
                    <p style={{ fontWeight: 600, marginTop: '2px' }}>{selectedAsset.warrantyExpiry}</p>
                  </div>
                )}
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Status:</span>
                  <div style={{ marginTop: '4px' }}><StatusBadge status={selectedAsset.status} /></div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
                <h5 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '12px' }}>Department Allocation</h5>

                {activeAlloc ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <Alert variant="success">
                      Currently allocated to department: <strong>{activeAlloc.departmentName}</strong>
                    </Alert>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      <p>Allocated on: {activeAlloc.allocatedAt}</p>
                      <p style={{ marginTop: '4px' }}>Allocated units: {activeAlloc.allocatedUnits}</p>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => { setIsDrawerOpen(false); navigate('/dashboard/allocations'); }}
                    >
                      <Building size={14} />
                      Manage in Allocation Module
                    </Button>
                  </div>
                ) : selectedAsset.status === 'Available' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      This asset is available and can be allocated to a department.
                    </p>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => { setIsDrawerOpen(false); navigate('/dashboard/allocations'); }}
                    >
                      <Building size={14} />
                      Allocate to Department
                    </Button>
                  </div>
                ) : (
                  <Alert variant="warning">
                    Asset is currently <strong>{selectedAsset.status}</strong>. Allocation not available.
                  </Alert>
                )}
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
                <h5 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '16px' }}>Allocation History</h5>
                <AllocationTimeline assetId={selectedAsset.id} />
              </div>
            </div>
          );
        })()}
      </Drawer>

      <Modal
        isOpen={isCreateCategoryOpen}
        onClose={() => setIsCreateCategoryOpen(false)}
        title="Create New Asset Category"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsCreateCategoryOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleCatSubmit(onCreateCategorySubmit)} isLoading={isSubmittingCat}>Create Category</Button>
          </>
        }
      >
        <form onSubmit={handleCatSubmit(onCreateCategorySubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="cat-name">Category Name</label>
            <div style={{ position: 'relative' }}>
              <Tag size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
              <input
                id="cat-name"
                type="text"
                placeholder="e.g. Laptop"
                {...registerCat('name')}
                className="form-input"
                style={{ paddingLeft: '40px', width: '100%' }}
              />
            </div>
            {catErrors.name && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{catErrors.name.message}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="cat-desc">Description</label>
            <textarea
              id="cat-desc"
              placeholder="e.g. Dell laptops"
              {...registerCat('description')}
              className="form-input"
              style={{ width: '100%', minHeight: '70px', padding: '12px' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="cat-sku-prefix">SKU Prefix</label>
              <input
                id="cat-sku-prefix"
                type="text"
                placeholder="e.g. LAP"
                {...registerCat('skuPrefix')}
                className="form-input"
                style={{ width: '100%', textTransform: 'uppercase' }}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="cat-total-units">Total Units</label>
              <input
                id="cat-total-units"
                type="number"
                min={0}
                placeholder="e.g. 50"
                {...registerCat('totalUnits', { valueAsNumber: true })}
                className="form-input"
                style={{ width: '100%' }}
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AssetDirectory;
