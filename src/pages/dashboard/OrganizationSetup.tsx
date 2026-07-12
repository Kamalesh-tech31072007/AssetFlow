import React, { useState } from 'react';
import { useApp, User, UserRole } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { SearchBar } from '../../components/common/SearchBar';
import { Badge } from '../../components/common/Badge';
import { Alert } from '../../components/common/Alert';
import { Modal } from '../../components/common/Modal';
import { UserPlus, ShieldAlert, Award } from 'lucide-react';

export const OrganizationSetup: React.FC = () => {
  const { users, promoteEmployee, currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<'departments' | 'categories' | 'employees'>('employees');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Promotion modal state
  const [isPromoteOpen, setIsPromoteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [roleToPromote, setRoleToPromote] = useState<UserRole>('Employee');

  // Hardcode departments & categories list for skeleton visual fidelity
  const [departments, setDepartments] = useState([
    { id: 'd-1', name: 'Engineering', head: 'John Doe', staffCount: 18, budget: '$150,000' },
    { id: 'd-2', name: 'Product Design', head: 'Sarah Connor', staffCount: 6, budget: '$65,000' },
    { id: 'd-3', name: 'Procurement', head: 'Jane Smith', staffCount: 4, budget: '$40,000' },
    { id: 'd-4', name: 'IT Operations', head: 'System Administrator', staffCount: 3, budget: '$90,000' },
  ]);

  const [categories, setCategories] = useState([
    { id: 'c-1', name: 'Laptops', code: 'LAP', count: 24, description: 'Corporate developer machines' },
    { id: 'c-2', name: 'Tablets', code: 'TAB', count: 12, description: 'Shared test iPads and devices' },
    { id: 'c-3', name: 'Displays', code: 'DIS', count: 15, description: 'Office monitors and TVs' },
    { id: 'c-4', name: 'Furniture', code: 'FUR', count: 42, description: 'Desks, standing tables, ergonomic chairs' },
    { id: 'c-5', name: 'AV Equipment', code: 'AV', count: 8, description: 'Audio video conference kits' },
  ]);

  const handlePromoteClick = (user: User) => {
    setSelectedUser(user);
    setRoleToPromote(user.role);
    setIsPromoteOpen(true);
  };

  const handleConfirmPromotion = () => {
    if (selectedUser) {
      promoteEmployee(selectedUser.id, roleToPromote);
      setIsPromoteOpen(false);
      setSelectedUser(null);
      alert(`User role successfully updated to ${roleToPromote}. Changes take effect on next login.`);
    }
  };

  const filteredEmployees = users.filter((u) => {
    const fullName = `${u.firstName} ${u.lastName}`.toLowerCase();
    return fullName.includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const filteredDepts = departments.filter((d) =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) || d.head.toLowerCase().includes(searchQuery.toLowerCase())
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

      {/* Toolbar Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={`Search ${activeTab}...`}
        />
        <div style={{ display: 'flex', gap: '12px' }}>
          <Button
            variant="primary"
            onClick={() => {
              if (activeTab === 'employees') {
                alert('Add new employee by registering an account on the login portal.');
              } else {
                alert(`Registering new ${activeTab} is disabled in this UI skeleton.`);
              }
            }}
          >
            Add {activeTab === 'employees' ? 'Employee' : activeTab === 'departments' ? 'Department' : 'Category'}
          </Button>
        </div>
      </div>

      {/* Tab Panels */}
      {activeTab === 'employees' && (
        <Card title="Corporate Directory" subtitle="Manage all employee roles and permission overrides.">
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
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{row.department || 'General'}</div>
                    </div>
                  </div>
                ),
              },
              { header: 'Email Address', accessor: 'email' },
              { header: 'Phone', accessor: (row) => row.phone || '—' },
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
                    disabled={currentUser?.email === row.email} // Cannot demote/promote yourself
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
        </Card>
      )}

      {activeTab === 'departments' && (
        <Card title="Business Departments" subtitle="Organizational structural segments within the company.">
          <Table
            columns={[
              { header: 'Department Name', accessor: 'name' },
              { header: 'Department Head', accessor: 'head' },
              { header: 'Staff Members', accessor: (row) => `${row.staffCount} Employees` },
              { header: 'Annual Budget', accessor: 'budget' },
            ]}
            data={filteredDepts}
          />
        </Card>
      )}

      {activeTab === 'categories' && (
        <Card title="Asset Categories" subtitle="Hardware and item classification groups.">
          <Table
            columns={[
              { header: 'Category Name', accessor: 'name' },
              { header: 'SKU Prefix Code', accessor: (row) => <Badge variant="info">{row.code}</Badge> },
              { header: 'Total Units', accessor: (row) => `${row.count} items` },
              { header: 'Description', accessor: 'description' },
            ]}
            data={filteredCategories}
          />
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
          </div>
        )}
      </Modal>
    </div>
  );
};
export default OrganizationSetup;
