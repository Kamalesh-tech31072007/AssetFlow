import React, { useState } from 'react';
import { useApp, DepartmentAllocation } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { Alert } from '../../components/common/Alert';
import { ArrowLeftRight, RotateCcw, Building } from 'lucide-react';

export const AssetAllocation: React.FC = () => {
  const {
    allocations,
    categories,
    departments,
    allocateAssetToDept,
    returnAssetFromDept,
    currentUser,
    allocationSummary,
  } = useApp();

  const [isReturnOpen, setIsReturnOpen] = useState(false);
  const [selectedAllocation, setSelectedAllocation] = useState<DepartmentAllocation | null>(null);

  const [isAllocateOpen, setIsAllocateOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [departmentUnits, setDepartmentUnits] = useState<Record<string, number>>({});

  const handleReturnClick = (al: DepartmentAllocation) => {
    setSelectedAllocation(al);
    setIsReturnOpen(true);
  };

  const handleConfirmReturn = async () => {
    if (selectedAllocation) {
      await returnAssetFromDept(selectedAllocation.id);
      setIsReturnOpen(false);
      setSelectedAllocation(null);
    }
  };

  const handleAllocate = async () => {
    if (!selectedCategoryId) {
      alert('Please select an asset category.');
      return;
    }

    if (remainingUnits < 0) {
      alert('Allocation exceeds the available units for this category.');
      return;
    }

    await allocateAssetToDept(
      selectedCategoryId,
      departments.map((dept) => ({
        departmentId: dept.id,
        allocatedUnits: Number(departmentUnits[dept.id] || 0),
      }))
    );
    setIsAllocateOpen(false);
    setSelectedCategoryId('');
    setDepartmentUnits({});
  };

  const activeAllocations = allocations.filter((al) => al.status === 'Active');
  const returnedAllocations: DepartmentAllocation[] = [];
  const selectedCategory = categories.find((cat) => cat.id === selectedCategoryId);
  const allocatedTotal = departments.reduce((sum, dept) => sum + Number(departmentUnits[dept.id] || 0), 0);
  const availableUnits = Number(selectedCategory?.availableCount ?? selectedCategory?.totalUnits ?? 0);
  const remainingUnits = availableUnits - allocatedTotal;
  const exceedsTotal = remainingUnits < 0;

  const canAllocate = currentUser?.role === 'Administrator' || currentUser?.role === 'Asset Manager';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Department Asset Allocation</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
            Manage asset distribution across departments, track active allocations, and process returns.
          </p>
        </div>
        {canAllocate && (
          <Button
            variant="primary"
            onClick={() => setIsAllocateOpen(true)}
            leftIcon={<Building size={16} />}
          >
            Allocate to Department
          </Button>
        )}
      </div>

      {allocationSummary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '16px' }}>
          <Card title={String(allocationSummary.totalAssets)} subtitle="Total Assets" />
          <Card title={String(allocationSummary.allocatedUnits)} subtitle="Allocated" />
          <Card title={String(allocationSummary.availableUnits)} subtitle="Available" />
          <Card title={String(allocationSummary.totalDepartments)} subtitle="Total Departments" />
          <Card title={String(allocationSummary.activeDepartments)} subtitle="Depts with Assets" />
        </div>
      )}

      <Card
        title="Active Department Allocations"
        subtitle="Assets currently assigned to departments."
      >
        <Table
          columns={[
            { header: 'Category', accessor: 'categoryName' },
            { header: 'Department', accessor: 'departmentName' },
            { header: 'Allocated Units', accessor: (row) => `${row.allocatedUnits}` },
            { header: 'Available Units', accessor: (row) => `${row.categoryAvailableUnits}` },
            { header: 'Updated On', accessor: 'allocatedAt' },
            {
              header: 'Status',
              accessor: () => (
                <Badge variant="success">Active</Badge>
              ),
            },
            ...(canAllocate ? [{
              header: 'Actions',
              accessor: (row: DepartmentAllocation) => (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleReturnClick(row)}
                  leftIcon={<RotateCcw size={14} />}
                >
                  Clear Units
                </Button>
              ),
            }] : []),
          ]}
          data={activeAllocations}
          emptyMessage="No active department allocations."
        />
      </Card>

      <Card
        title="Return History"
        subtitle="Previously allocated assets that have been returned."
      >
        <Table
          columns={[
            { header: 'Category', accessor: 'categoryName' },
            { header: 'Department', accessor: 'departmentName' },
            { header: 'Allocated Units', accessor: (row) => `${row.allocatedUnits}` },
            { header: 'Updated On', accessor: 'allocatedAt' },
            {
              header: 'Status',
              accessor: () => (
                <Badge variant="info">Returned</Badge>
              ),
            },
          ]}
          data={returnedAllocations}
          emptyMessage="No returned allocations yet."
        />
      </Card>

      <Modal
        isOpen={isReturnOpen}
        onClose={() => setIsReturnOpen(false)}
        title="Confirm Asset Return"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsReturnOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleConfirmReturn}>Confirm Return</Button>
          </>
        }
      >
        {selectedAllocation && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <Alert variant="warning">
              This will update the asset status back to <strong>Available</strong> and mark this department allocation as returned.
            </Alert>
            <div style={{ fontSize: '0.9rem' }}>
              <p>Category: <strong>{selectedAllocation.categoryName}</strong></p>
              <p style={{ marginTop: '8px' }}>Department: <strong>{selectedAllocation.departmentName}</strong></p>
              <p style={{ marginTop: '8px' }}>Allocated Units: {selectedAllocation.allocatedUnits}</p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={isAllocateOpen}
        onClose={() => setIsAllocateOpen(false)}
        title="Allocate Asset to Department"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsAllocateOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAllocate} disabled={exceedsTotal}>Allocate Asset</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="alloc-asset">Select Asset Category</label>
            <select
              id="alloc-asset"
              className="form-input"
              value={selectedCategoryId}
              onChange={(e) => {
                const categoryId = e.target.value;
                setSelectedCategoryId(categoryId);
                const nextCategoryAllocations = allocations.filter((allocation) => allocation.categoryId === categoryId);
                setDepartmentUnits(Object.fromEntries(nextCategoryAllocations.map((allocation) => [allocation.departmentId, allocation.allocatedUnits])));
              }}
              style={{ background: 'var(--sidebar-bg)' }}
            >
              <option value="">Choose category...</option>
              {categories.map((a) => (
                <option key={a.id} value={a.id}>{a.name} ({a.availableCount || 0} available)</option>
              ))}
            </select>
          </div>

          {selectedCategory && (
            <div style={{ fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <p><strong>{selectedCategory.name}</strong></p>
              <p>Total Units: {selectedCategory.totalUnits || 0}</p>
              <p>Available: {availableUnits}</p>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Departments</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {departments.map((d) => (
                <div key={d.id} style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '12px', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.9rem' }}>{d.name}</span>
                  <input
                    type="number"
                    min={0}
                    className="form-input"
                    value={departmentUnits[d.id] || ''}
                    onChange={(e) => setDepartmentUnits((current) => ({
                      ...current,
                      [d.id]: Math.max(0, Number(e.target.value || 0)),
                    }))}
                  />
                </div>
              ))}
            </div>
          </div>

          <div style={{ fontSize: '0.9rem', color: exceedsTotal ? 'var(--danger)' : 'var(--text-secondary)' }}>
            <div>Allocated: {allocatedTotal}</div>
            <div>Remaining: {remainingUnits}</div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AssetAllocation;
