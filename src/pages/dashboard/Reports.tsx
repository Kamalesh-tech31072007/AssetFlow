import React from 'react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { BarChart, LineChart, DonutChart, Heatmap } from '../../components/common/VisualPlaceholders';
import { FileSpreadsheet, FileDown, TrendingUp, DollarSign, CalendarCheck, ShieldCheck } from 'lucide-react';

export const Reports: React.FC = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Analytics & Reports</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Overview of corporate inventory allocations, maintenance trends, and operational costs.</p>
        </div>
        
        {/* Export Buttons */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <Button variant="secondary" onClick={() => alert('PDF export completed.')} leftIcon={<FileDown size={16} />}>
            Export PDF
          </Button>
          <Button variant="primary" onClick={() => alert('CSV spreadsheet generated.')} leftIcon={<FileSpreadsheet size={16} />}>
            Export Spreadsheet
          </Button>
        </div>
      </div>

      {/* Highlights summary grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <Card title="$42,850" subtitle="Inventory Procurement Cost" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--success)', marginTop: '6px' }}>
            <TrendingUp size={14} /> <span>+12.4% vs last Q</span>
          </div>
        </Card>
        
        <Card title="15 Days" subtitle="Average Allocation Lifecycle" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
            <span>Within corporate SLAs</span>
          </div>
        </Card>

        <Card title="98.2%" subtitle="Facility Utilization Rate" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--success)', marginTop: '6px' }}>
            <TrendingUp size={14} /> <span>+4.2% since remote shift</span>
          </div>
        </Card>

        <Card title="0 Critical" subtitle="Open Maintenance Tickets" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
            <span>All systems diagnostic nominal</span>
          </div>
        </Card>
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        
        {/* Chart 1 */}
        <Card title="Allocation Lifecycle (Time Series)" subtitle="Active custody timelines of hardware assets (units / months)">
          <div style={{ padding: '12px 0' }}>
            <LineChart />
          </div>
        </Card>

        {/* Chart 2 */}
        <Card title="Resource Categories Distribution" subtitle="Inventory split among laptops, displays, furniture, AV (cost index)">
          <div style={{ padding: '12px 0' }}>
            <BarChart />
          </div>
        </Card>

        {/* Chart 3 */}
        <Card title="Department Utilization Split" subtitle="Resource units allocated to each divisional segment">
          <div style={{ padding: '12px 0' }}>
            <DonutChart />
          </div>
        </Card>

        {/* Chart 4 */}
        <Card title="Maintenance Operations Density" subtitle="Calendar frequency of logged hardware checks and resolution actions">
          <div style={{ padding: '12px 0' }}>
            <Heatmap />
          </div>
        </Card>
      </div>
    </div>
  );
};
export default Reports;
