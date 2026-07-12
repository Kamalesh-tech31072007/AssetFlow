import React, { useState } from 'react';
import { useApp, User, UserRole } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { SearchBar } from '../../components/common/SearchBar';
import { Badge } from '../../components/common/Badge';
import { Alert } from '../../components/common/Alert';
import { Modal } from '../../components/common/Modal';
import { ShieldAlert, Award, Building, Tag } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const departmentSchema = z.object({
  name: z.string().min(2, 'Department name must be at least 2 characters.'),
  description: z.string().optional(),
  headUserId: z.string().optional(),
});

type DepartmentFormValues = z.infer<typeof departmentSchema>;

const categorySchema = z.object({
  name: z.string().min(2, 'Category name must be at least 2 characters.'),
  description: z.string().optional(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

export const OrganizationSetup: React.FC = () => {
  const {
    users,
    promoteEmployee,
    currentUser,
    departments,
    categories,
    createDepartment,
    deactivateDepartment,
    createCategory,
    deleteCategory,
    assignUserDepartment,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'departments' | 'categories' | 'employees'>('employees');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals state
  const [isPromoteOpen, setIsPromoteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [roleToPromote, setRoleToPromote] = useState<UserRole>('Employee');
  const [deptToAssign, setDeptToAssign] = useState<string>('');

  const [isAddDeptOpen, setIsAddDeptOpen] = useState(false);
  const [isAddCatOpen, setIsAddCatOpen] = useState(false);

  // React Hook Form for Department
  const {
    register: registerDept,
    handleSubmit: handleDeptSubmit,
    reset: resetDept,
    formState: { errors: deptErrors, isSubmitting: isSubmittingDept },
  } = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      name: '',
      description: '',
      headUserId: '',
    },
  });

  // React Hook Form for Category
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
    },
  });

  const handlePromoteClick = (user: User) => {
    setSelectedUser(user);
    setRoleToPromote(user.role);
    setDeptToAssign(user.departmentId || '');
    setIsPromoteOpen(true);
  };

  const handleConfirmPromotion = async () => {
    if (selectedUser) {
      promoteEmployee(selectedUser.id, roleToPromote);
      await assignUserDepartment(selectedUser.id, deptToAssign || null);
      setIsPromoteOpen(false);
      setSelectedUser(null);
      alert(`User permissions and department assignment updated.`);
    }
  };

  const onAddDeptSubmit = async (values: DepartmentFormValues) => {
    await createDepartment({
      name: values.name,
      description: values.description,
      headUserId: values.headUserId || undefined,
    });
    setIsAddDeptOpen(false);
    resetDept();
  };

  const onAddCatSubmit = async (values: CategoryFormValues) => {
    await createCategory({
      name: values.name,
      description: values.description,
    });
    setIsAddCatOpen(false);
    resetCat();
  };

  const filteredEmployees = users.filter((u) => {
    const fullName = `${u.firstName} ${u.lastName}`.toLowerCase();
    return fullName.includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const filteredDepts = departments.filter((d) =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) || (d.headName && d.headName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Organization Setup</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Configure structural divisions, item categories, and user directory accesses.</p>
      </div>

      {/* Tabs Menu */}
      <div className="tabs-container">
        <button
          className={`tab-btn ${activeTab === 'employees' ? 'active' : ''}`}
          onClick={() => { setActiveTab('employees'); setSearchQuery(''); }}
        >
          Employee Directory
        </button>
        <button
          className={`tab-btn ${activeTab === 'departments' ? 'active' : ''}`}
          onClick={() => { setActiveTab('departments'); setSearchQuery(''); }}
        >
          Departments
        </button>
        <button
          className={`tab-btn ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => { setActiveTab('categories'); setSearchQuery(''); }}
        >
          Asset Categories
        </button>
      </div>

      {/* Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={`Search ${activeTab}...`}
        />
        <div style={{ display: 'flex', gap: '12px' }}>
          {activeTab !== 'employees' && (
            <Button
              variant="primary"
              onClick={() => {
                if (activeTab === 'departments') {
                  setIsAddDeptOpen(true);
                } else {
                  setIsAddCatOpen(true);
                }
              }}
            >
              Add {activeTab === 'departments' ? 'Department' : 'Category'}
            </Button>
          )}
        </div>
      </div>

      {/* Tab Panels */}
      {activeTab === 'employees' && (
        <Card title="Corporate Directory" subtitle="Manage all employee roles and permission overrides.">
          {filteredEmployees.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No employees registered.
            </div>
          ) : (
            <Table
              columns={[
                {
                  header: 'Employee Name',
                  accessor: (row) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.03)', display: 'grid', placeContent: 'center', fontWeight: 600, color: 'var(--primary)' }}>
                        {row.firstName[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{row.firstName} {row.lastName}</div>
                      </div>
                    </div>
                  ),
                },
                { header: 'Email Address', accessor: 'email' },
                {
                  header: 'Assigned Role',
                  accessor: (row) => (
                    <Badge variant={row.role === 'Administrator' ? 'danger' : row.role === 'Asset Manager' ? 'warning' : row.role === 'Department Head' ? 'info' : 'primary'}>
                      {row.role}
                    </Badge>
                  ),
                },
                {
                  header: 'Action',
                  accessor: (row) => (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={currentUser?.email === row.email}
                      onClick={() => handlePromoteClick(row)}
                      leftIcon={<Award size={14} />}
                    >
                      Manage Role
                    </Button>
                  ),
                },
              ]}
              data={filteredEmployees}
            />
          )}
        </Card>
      )}

      {activeTab === 'departments' && (
        <Card title="Business Departments" subtitle="Organizational structural segments within the company.">
          {filteredDepts.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No departments registered.
            </div>
          ) : (
            <Table
              columns={[
                { header: 'Department Name', accessor: 'name' },
                { header: 'Department Head', accessor: 'headName' },
                { header: 'Staff Members', accessor: (row) => `${row.staffCount} Employees` },
                { header: 'Description', accessor: 'description' },
                {
                  header: 'Action',
                  accessor: (row) => (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (window.confirm(`Deactivate department "${row.name}"?`)) {
                          deactivateDepartment(row.id);
                        }
                      }}
                      style={{ color: 'var(--danger)' }}
                    >
                      Deactivate
                    </Button>
                  ),
                },
              ]}
              data={filteredDepts}
            />
          )}
        </Card>
      )}

      {activeTab === 'categories' && (
        <Card title="Asset Categories" subtitle="Hardware and item classification groups.">
          {filteredCategories.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No categories registered.
            </div>
          ) : (
            <Table
              columns={[
                { header: 'Category Name', accessor: 'name' },
                { header: 'SKU Prefix Code', accessor: (row) => <Badge variant="info">{row.code}</Badge> },
                { header: 'Total Units', accessor: (row) => `${row.count} items` },
                { header: 'Description', accessor: 'description' },
                {
                  header: 'Action',
                  accessor: (row) => (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (window.confirm(`Delete category "${row.name}"?`)) {
                          deleteCategory(row.id);
                        }
                      }}
                      style={{ color: 'var(--danger)' }}
                    >
                      Delete
                    </Button>
                  ),
                },
              ]}
              data={filteredCategories}
            />
          )}
        </Card>
      )}

      {/* Role Promotion Modal */}
      <Modal
        isOpen={isPromoteOpen}
        onClose={() => setIsPromoteOpen(false)}
        title="Override Corporate Role Permissions"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsPromoteOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleConfirmPromotion}>Update Permissions</Button>
          </>
        }
      >
        {selectedUser && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <Alert variant="warning">
              <div style={{ display: 'flex', gap: '8px' }}>
                <ShieldAlert size={16} style={{ flexShrink: 0 }} />
                <span>
                  Modifying roles modifies menu accesses. <strong>{selectedUser.firstName} {selectedUser.lastName}</strong> will be logged out or see menu switches on their next login session.
                </span>
              </div>
            </Alert>

            <div style={{ fontSize: '0.9rem' }}>
              <p>User Email: <strong>{selectedUser.email}</strong></p>
              <p style={{ marginTop: '8px' }}>Current Role: <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{selectedUser.role}</span></p>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="promote-role">Assign New Role</label>
              <select
                id="promote-role"
                value={roleToPromote}
                onChange={(e) => setRoleToPromote(e.target.value as UserRole)}
                className="form-input"
                style={{ background: 'var(--sidebar-bg)' }}
              >
                <option value="Employee">Employee (Default view, booking permissions)</option>
                <option value="Department Head">Department Head (Approve local resource bookings)</option>
                <option value="Asset Manager">Asset Manager (Manage and register assets, file repairs)</option>
                <option value="Administrator">Administrator (Audit checks, directories, configuration)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="promote-dept">Assign Corporate Department</label>
              <select
                id="promote-dept"
                value={deptToAssign}
                onChange={(e) => setDeptToAssign(e.target.value)}
                className="form-input"
                style={{ background: 'var(--sidebar-bg)' }}
              >
                <option value="">None / Unassigned</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Department Modal */}
      <Modal
        isOpen={isAddDeptOpen}
        onClose={() => setIsAddDeptOpen(false)}
        title="Create New Corporate Department"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsAddDeptOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleDeptSubmit(onAddDeptSubmit)} isLoading={isSubmittingDept}>Create Department</Button>
          </>
        }
      >
        <form onSubmit={handleDeptSubmit(onAddDeptSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="dept-name">Department Name</label>
            <div style={{ position: 'relative' }}>
              <Building size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
              <input
                id="dept-name"
                type="text"
                placeholder="e.g. IT Operations"
                {...registerDept('name')}
                className="form-input"
                style={{ paddingLeft: '40px', width: '100%' }}
              />
            </div>
            {deptErrors.name && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{deptErrors.name.message}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="dept-desc">Description</label>
            <textarea
              id="dept-desc"
              placeholder="Provide organizational scope..."
              {...registerDept('description')}
              className="form-input"
              style={{ width: '100%', minHeight: '80px', padding: '12px' }}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="dept-head">Assign Department Head</label>
            <select
              id="dept-head"
              {...registerDept('headUserId')}
              className="form-input"
              style={{ background: 'var(--sidebar-bg)', width: '100%' }}
            >
              <option value="">No Head Assigned (General staff)</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.email})</option>
              ))}
            </select>
          </div>
        </form>
      </Modal>

      {/* Add Category Modal */}
      <Modal
        isOpen={isAddCatOpen}
        onClose={() => setIsAddCatOpen(false)}
        title="Create New Asset Category"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsAddCatOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleCatSubmit(onAddCatSubmit)} isLoading={isSubmittingCat}>Create Category</Button>
          </>
        }
      >
        <form onSubmit={handleCatSubmit(onAddCatSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="cat-name">Category Name</label>
            <div style={{ position: 'relative' }}>
              <Tag size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
              <input
                id="cat-name"
                type="text"
                placeholder="e.g. Virtual Reality Displays"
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
              placeholder="e.g. Ergo workstations, monitors..."
              {...registerCat('description')}
              className="form-input"
              style={{ width: '100%', minHeight: '80px', padding: '12px' }}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default OrganizationSetup;
