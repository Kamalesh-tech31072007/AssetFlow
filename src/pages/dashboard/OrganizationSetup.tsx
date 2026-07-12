import React, { useState } from 'react';
import { useApp, User, UserRole } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { SearchBar } from '../../components/common/SearchBar';
import { Badge } from '../../components/common/Badge';
import { Alert } from '../../components/common/Alert';
import { Modal } from '../../components/common/Modal';
import { ShieldAlert, Award, Building } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const departmentSchema = z.object({
  name: z.string().min(2, 'Department name must be at least 2 characters.'),
  description: z.string().optional(),
  headUserId: z.string().optional(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional(),
});

type DepartmentFormValues = z.infer<typeof departmentSchema>;

export const OrganizationSetup: React.FC = () => {
  const {
    users,
    promoteEmployee,
    currentUser,
    departments,
    createDepartment,
    deactivateDepartment,
    assignUserDepartment,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'departments' | 'employees'>('employees');
  const [searchQuery, setSearchQuery] = useState('');

  const [isPromoteOpen, setIsPromoteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [roleToPromote, setRoleToPromote] = useState<UserRole>('Employee');
  const [deptToAssign, setDeptToAssign] = useState<string>('');

  const [isAddDeptOpen, setIsAddDeptOpen] = useState(false);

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
      email: '',
      phone: '',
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
      alert('User permissions and department assignment updated.');
    }
  };

  const onAddDeptSubmit = async (values: DepartmentFormValues) => {
    await createDepartment({
      name: values.name,
      description: values.description,
      headUserId: values.headUserId || undefined,
      email: values.email || undefined,
      phone: values.phone || undefined,
    });
    setIsAddDeptOpen(false);
    resetDept();
  };

  const filteredEmployees = users.filter((u) => {
    const fullName = `${u.firstName} ${u.lastName}`.toLowerCase();
    return fullName.includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const filteredDepts = departments.filter((d) =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) || (d.headName && d.headName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Organization Setup</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Configure structural divisions and employee directory access.</p>
      </div>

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
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={`Search ${activeTab}...`}
        />
        <div style={{ display: 'flex', gap: '12px' }}>
          {activeTab === 'departments' && (
            <Button variant="primary" onClick={() => setIsAddDeptOpen(true)}>
              Add Department
            </Button>
          )}
        </div>
      </div>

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
                { header: 'Staff', accessor: (row) => `${row.staffCount} members` },
                { header: 'Assets', accessor: (row) => `${row.assetCount || 0} allocated` },
                { header: 'Email', accessor: (row) => row.email || '—' },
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
              <option value="">No Head Assigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.email})</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="dept-email">Department Email</label>
              <input
                id="dept-email"
                type="email"
                placeholder="e.g. it@company.com"
                {...registerDept('email')}
                className="form-input"
                style={{ width: '100%' }}
              />
              {deptErrors.email && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{deptErrors.email.message}</p>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="dept-phone">Department Phone</label>
              <input
                id="dept-phone"
                type="text"
                placeholder="e.g. +1 555 0100"
                {...registerDept('phone')}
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

export default OrganizationSetup;
