import React from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { BarChart, LineChart, DonutChart } from '../../components/common/VisualPlaceholders';
import { FileSpreadsheet, FileDown, TrendingUp, Clock } from 'lucide-react';

export const Reports: React.FC = () => {
  const { allocations, departments, categories, allocationSummary } = useApp();

  // ─── 1. METRICS CALCULATIONS ───────────────────────────────────────

  const totalUnits = allocationSummary?.totalAssets ?? categories.reduce((sum, c) => sum + (c.totalUnits || 0), 0);
  const allocatedUnits = allocationSummary?.allocatedUnits ?? allocations.reduce((sum, a) => sum + a.allocatedUnits, 0);
  const availableUnits = allocationSummary?.availableUnits ?? categories.reduce((sum, c) => sum + (c.availableCount || 0), 0);

  const activeAllocs = allocations.filter(al => al.status === 'Active');
  const averageLifecycle = activeAllocs.length > 0
    ? `${allocatedUnits} Active`
    : '0 Active';

  const utilizationRate = totalUnits > 0
    ? `${(((allocatedUnits) / totalUnits) * 100).toFixed(1)}%`
    : '0.0%';

  const deptAssetCount = allocationSummary?.activeDepartments || 0;

  // ─── 2. CHART BINDINGS ─────────────────────────────────────────────

  const barChartData = (allocationSummary?.categoryDistribution || categories.map(cat => ({
    category_name: cat.name,
    allocated_units: cat.allocatedUnits || 0,
  }))).map(cat => ({
    label: cat.category_name,
    value: Number(cat.allocated_units || 0)
  })).filter(d => d.value > 0);

  const finalBarData = barChartData.length > 0 ? barChartData : [
    { label: 'No Allocations', value: 0 },
  ];

  const colors = ['var(--primary)', 'var(--info)', 'var(--success)', 'var(--warning)', '#f43f5e', '#ec4899', '#3b82f6'];
  const donutChartData = (allocationSummary?.departmentDistribution || departments.map((d) => ({
    department_name: d.name,
    allocated_units: d.assetCount || 0,
  }))).map((d, idx) => ({
    label: d.department_name,
    value: Number(d.allocated_units || 0),
    color: colors[idx % colors.length]
  })).filter(d => d.value > 0);

  const finalDonutData = donutChartData.length > 0 ? donutChartData : [
    { label: 'No Departments', value: 1, color: 'var(--text-muted)' }
  ];

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const trendByMonth = new Map((allocationSummary?.monthlyAllocationTrend || []).map((item) => [Number(item.month_number), Number(item.allocated_units)]));
  const lineChartData = months.map((m, idx) => {
    return { label: m, value: trendByMonth.get(idx + 1) || 0 };
  });

  const deptCategoryData = (allocationSummary?.departmentCategoryAllocation || []).map((item) => ({
    label: `${item.department_name} / ${item.category_name}`,
    value: Number(item.allocated_units || 0),
  })).filter(d => d.value > 0).slice(0, 12);

  // ─── 3. EXPORT HANDLERS ───────────────────────────────────────────

  const handleExportSpreadsheet = () => {
    if (allocations.length === 0) {
      alert('No database statistics available to export.');
      return;
    }

    const headers = ['Department', 'Category', 'Allocated Units', 'Category Total Units', 'Category Available Units', 'Updated On'];
    const rows = allocations.map(a => [
      `"${a.departmentName.replace(/"/g, '""')}"`,
      `"${a.categoryName.replace(/"/g, '""')}"`,
      a.allocatedUnits,
      a.totalUnits,
      a.categoryAvailableUnits,
      a.allocatedAt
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
        <Card title={String(totalUnits)} subtitle="Total Assets" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--success)', marginTop: '6px' }}>
            <TrendingUp size={14} /> <span>Dynamic DB sum</span>
          </div>
        </Card>
        
        <Card title={averageLifecycle} subtitle="Allocated Units" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
            <Clock size={14} /> <span>Calculated from log cycles</span>
          </div>
        </Card>

        <Card title={utilizationRate} subtitle="Utilization Rate" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--success)', marginTop: '6px' }}>
            <TrendingUp size={14} /> <span>Department allocation units</span>
          </div>
        </Card>

        <Card title={`${deptAssetCount} Active`} subtitle="Departments with Allocations" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '6px' }}>
            <span>Active dept asset assignments</span>
          </div>
        </Card>
      </div>

      {/* Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        
        {/* Chart 1 */}
        <Card title="Monthly Allocation Trend" subtitle="Department allocation units by month">
          <div style={{ padding: '12px 0' }}>
            <LineChart data={lineChartData} />
          </div>
        </Card>

        {/* Chart 2 */}
        <Card title="Category Distribution" subtitle="Allocated units by category">
          <div style={{ padding: '12px 0' }}>
            <BarChart data={finalBarData} />
          </div>
        </Card>

        {/* Chart 3 */}
        <Card title="Department Distribution" subtitle="Allocated units by department">
          <div style={{ padding: '12px 0' }}>
            <DonutChart data={finalDonutData} />
          </div>
        </Card>

        {/* Chart 4 */}
        <Card title="Department vs Category Allocation" subtitle="Allocated units by department and category">
          <div style={{ padding: '12px 0' }}>
            <BarChart data={deptCategoryData.length > 0 ? deptCategoryData : [{ label: 'No Allocations', value: 0 }]} />
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Reports;
