import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { SearchBar } from '../../components/common/SearchBar';
import { Button } from '../../components/common/Button';
import { ShieldCheck, Calendar, RefreshCcw } from 'lucide-react';

export const ActivityLogs: React.FC = () => {
  const { activityLogs } = useApp();
  const [searchVal, setSearchVal] = useState('');

  const filteredLogs = activityLogs.filter((log) => {
    return (
      log.action.toLowerCase().includes(searchVal.toLowerCase()) ||
      log.details.toLowerCase().includes(searchVal.toLowerCase()) ||
      log.userEmail.toLowerCase().includes(searchVal.toLowerCase())
    );
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>System Activity Logs</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Immutably audit all system logins, role promotions, and inventory status changes.</p>
        </div>
        <Button variant="secondary" onClick={() => alert('Log refresh triggered.')} leftIcon={<RefreshCcw size={16} />}>
          Refresh Logs
        </Button>
      </div>

      {/* Toolbar Search */}
      <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
        <SearchBar
          value={searchVal}
          onChange={setSearchVal}
          placeholder="Filter logs by email or action..."
        />
      </div>

      {/* Logs Table */}
      <Card title="Workspace Change Audit" subtitle="Operations ledger recording administrative alterations.">
        <Table
          columns={[
            {
              header: 'Action Performed',
              accessor: (row) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ShieldCheck size={16} style={{ color: 'var(--primary)' }} />
                  <span style={{ fontWeight: 600 }}>{row.action}</span>
                </div>
              ),
            },
            {
              header: 'User Email Address',
              accessor: (row) => <span style={{ color: '#c084fc', fontSize: '0.85rem' }}>{row.userEmail}</span>,
            },
            {
              header: 'Logged Change Details',
              accessor: 'details',
              width: '45%',
            },
            {
              header: 'Timestamp',
              accessor: (row) => (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <Calendar size={12} />
                  {row.timestamp}
                </span>
              ),
            },
          ]}
          data={filteredLogs}
        />
      </Card>
    </div>
  );
};
export default ActivityLogs;
