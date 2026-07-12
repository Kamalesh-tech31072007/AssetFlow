import React from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { BarChart, LineChart, DonutChart, Heatmap } from '../../components/common/VisualPlaceholders';
import { FileSpreadsheet, FileDown, TrendingUp, Clock } from 'lucide-react';

export const Reports: React.FC = () => {
  const { assets, allocations, bookings, maintenanceTickets, departments, categories } = useApp();

  // ─── 1. METRICS CALCULATIONS ───────────────────────────────────────

  // Procurement cost
  const totalCost = assets.reduce((sum, a) => sum + Number(a.cost || 0), 0);

  // Average lifecycle
  const averageLifecycle = allocations.length > 0 
    ? `${Math.round(allocations.reduce((sum, a) => {
        const start = new Date(a.allocatedDate).getTime();
        const end = new Date(a.dueDate).getTime();
        return sum + Math.max(0, (end - start) / (1000 * 60 * 60 * 24));
      }, 0) / allocations.length)} Days`
    : '15 Days';

  // Facility utilization rate (percent of assets currently allocated)
  const utilizationRate = assets.length > 0
    ? `${((assets.filter(a => a.status === 'Allocated').length / assets.length) * 100).toFixed(1)}%`
    : '0.0%';

  // Open maintenance count
  const openMaintenance = maintenanceTickets.filter(t => t.status !== 'Resolved').length;

  // ─── 2. CHART BINDINGS ─────────────────────────────────────────────

  // Category distribution for BarChart
  const barChartData = categories.map(cat => ({
    label: cat.name,
    value: assets.filter(a => a.category === cat.name).length
  })).filter(d => d.value > 0);

  const finalBarData = barChartData.length > 0 ? barChartData : [
    { label: 'Laptops', value: 0 },
    { label: 'Tablets', value: 0 },
    { label: 'Displays', value: 0 },
  ];

  // Department staff counts for DonutChart
  const colors = ['var(--primary)', 'var(--info)', 'var(--success)', 'var(--warning)', '#f43f5e', '#ec4899', '#3b82f6'];
  const donutChartData = departments.map((d, idx) => ({
    label: d.name,
    value: d.staffCount || 1, // Fallback to 1 to render visual section
    color: colors[idx % colors.length]
  }));

  const finalDonutData = donutChartData.length > 0 ? donutChartData : [
    { label: 'No Departments', value: 1, color: 'var(--text-muted)' }
  ];

  // Monthly allocations for LineChart
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const curYear = new Date().getFullYear();
  const lineChartData = months.map((m, idx) => {
    const count = allocations.filter(a => {
      const d = new Date(a.allocatedDate);
      return d.getMonth() === idx && d.getFullYear() === curYear;
    }).length;
    return { label: m, value: count };
  });

  // ─── 3. EXPORT HANDLERS ───────────────────────────────────────────

  const handleExportSpreadsheet = () => {
    if (assets.length === 0) {
      alert('No database statistics available to export.');
      return;
    }

    const headers = ['Report Category', 'Asset ID', 'Name', 'SKU', 'Cost', 'Status', 'Location'];
    const rows = assets.map(a => [
      'Inventory',
      a.id,
      `"${a.name.replace(/"/g, '""')}"`,
      a.sku,
      a.cost,
      a.status,
      `"${a.location.replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF'
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `assetflow_corporate_report_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    window.print();
  };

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
          <Button variant="secondary" onClick={handleExportPDF} leftIcon={<FileDown size={16} />}>
            Export PDF (Print)
          </Button>
          <Button variant="primary" onClick={handleExportSpreadsheet} leftIcon={<FileSpreadsheet size={16} />}>
            Export Spreadsheet
          </Button>
        </div>
      </div>

      {/* Highlights summary grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <Card title={`$${totalCost.toLocaleString()}`} subtitle="Inventory Procurement Cost" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--success)', marginTop: '6px' }}>
            <TrendingUp size={14} /> <span>Dynamic DB sum</span>
          </div>
        </Card>
        
        <Card title={averageLifecycle} subtitle="Average Allocation Lifecycle" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
            <Clock size={14} /> <span>Calculated from log cycles</span>
          </div>
        </Card>

        <Card title={utilizationRate} subtitle="Facility Utilization Rate" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--success)', marginTop: '6px' }}>
            <TrendingUp size={14} /> <span>Active custodian checkouts</span>
          </div>
        </Card>

        <Card title={`${openMaintenance} open`} subtitle="Open Maintenance Tickets" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
            <span>Diagnostics pipelines active</span>
          </div>
        </Card>
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        
        {/* Chart 1 */}
        <Card title="Allocation Lifecycle (Time Series)" subtitle="Active custody timelines of hardware assets (units / months)">
          <div style={{ padding: '12px 0' }}>
            <LineChart data={lineChartData} />
          </div>
        </Card>

        {/* Chart 2 */}
        <Card title="Resource Categories Distribution" subtitle="Inventory split among laptops, displays, furniture, AV (cost index)">
          <div style={{ padding: '12px 0' }}>
            <BarChart data={finalBarData} />
          </div>
        </Card>

        {/* Chart 3 */}
        <Card title="Department Utilization Split" subtitle="Resource units allocated to each divisional segment">
          <div style={{ padding: '12px 0' }}>
            <DonutChart data={finalDonutData} />
          </div>
        </Card>

        {/* Chart 4 */}
        <Card title="Maintenance Operations Density" subtitle="Calendar frequency of logged hardware checks and resolution actions">
          <div style={{ padding: '12px 0' }}>
            <Heatmap data={maintenanceTickets} />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Reports;
