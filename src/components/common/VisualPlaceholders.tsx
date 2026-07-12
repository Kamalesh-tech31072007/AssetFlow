import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, ChevronLeft, ChevronRight, User, Settings, ArrowRight, Play, Check } from 'lucide-react';
import { useApp, MaintenanceTicket } from '../../context/AppContext';

// ==========================================
// 1. DYNAMIC SVG CHARTS
// ==========================================

export const BarChart: React.FC<{ data?: { label: string; value: number }[] }> = ({ data }) => {
  const chartData = data || [
    { label: 'Laptops', value: 45 },
    { label: 'Monitors', value: 30 },
    { label: 'Furniture', value: 20 },
    { label: 'Phones', value: 15 },
    { label: 'Other', value: 8 },
  ];

  const maxValue = Math.max(...chartData.map((d) => d.value));
  const height = 180;
  const paddingBottom = 25;
  const chartHeight = height - paddingBottom;

  return (
    <div style={{ width: '100%', height: `${height}px`, display: 'flex', alignItems: 'flex-end', gap: '16px', padding: '10px 0' }}>
      {chartData.map((d, i) => {
        const barHeight = maxValue > 0 ? (d.value / maxValue) * chartHeight : 0;
        return (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
            <div style={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center' }}>
              <span style={{ position: 'absolute', top: '-24px', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {d.value}
              </span>
            </div>
            
            {/* Bar */}
            <div
              style={{
                width: '70%',
                maxWidth: '30px',
                height: `${barHeight}px`,
                background: 'linear-gradient(to top, rgba(124, 58, 237, 0.2), var(--primary))',
                borderRadius: '6px 6px 0 0',
                transition: 'var(--transition)',
                boxShadow: '0 0 10px rgba(124, 58, 237, 0.3)',
              }}
              title={`${d.label}: ${d.value}`}
            />
            
            {/* Label */}
            <span
              style={{
                marginTop: '8px',
                fontSize: '0.7rem',
                color: 'var(--text-secondary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '60px',
              }}
            >
              {d.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const LineChart: React.FC<{ data?: { label: string; value: number }[] }> = ({ data }) => {
  const chartData = data || [
    { label: 'Jan', value: 12 },
    { label: 'Feb', value: 18 },
    { label: 'Mar', value: 15 },
    { label: 'Apr', value: 28 },
    { label: 'May', value: 22 },
    { label: 'Jun', value: 35 },
    { label: 'Jul', value: 30 },
  ];

  const maxValue = Math.max(...chartData.map((d) => d.value));
  const width = 500;
  const height = 180;
  
  // Calculate points
  const points = chartData.map((d, index) => {
    const x = (index / (chartData.length - 1)) * (width - 40) + 20;
    const y = height - 30 - (maxValue > 0 ? (d.value / maxValue) * (height - 50) : 0);
    return { x, y, label: d.label, value: d.value };
  });

  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height - 20} L ${points[0].x} ${height - 20} Z`;

  return (
    <div style={{ width: '100%', overflow: 'hidden' }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '100%' }}>
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
          const y = 20 + ratio * (height - 50);
          return (
            <line
              key={index}
              x1="20"
              y1={y}
              x2={width - 20}
              y2={y}
              stroke="rgba(255, 255, 255, 0.04)"
              strokeWidth="1"
            />
          );
        })}

        {/* Shaded Area */}
        <path d={areaD} fill="url(#lineGrad)" />

        {/* Trend Line */}
        <path
          d={pathD}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: 'drop-shadow(0px 4px 6px rgba(124, 58, 237, 0.3))' }}
        />

        {/* Data points */}
        {points.map((p, index) => (
          <g key={index} style={{ cursor: 'pointer' }}>
            <circle
              cx={p.x}
              cy={p.y}
              r="4"
              fill="var(--background)"
              stroke="var(--primary)"
              strokeWidth="2"
            />
            {/* Tooltip values */}
            <text
              x={p.x}
              y={p.y - 10}
              fill="var(--text-primary)"
              fontSize="10"
              fontWeight="600"
              textAnchor="middle"
            >
              {p.value}
            </text>
            {/* Axis labels */}
            <text
              x={p.x}
              y={height - 5}
              fill="var(--text-secondary)"
              fontSize="10"
              textAnchor="middle"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

export const DonutChart: React.FC<{ data?: { label: string; value: number; color: string }[] }> = ({ data }) => {
  const chartData = data || [
    { label: 'Engineering', value: 40, color: 'var(--primary)' },
    { label: 'Product', value: 25, color: 'var(--info)' },
    { label: 'Marketing', value: 20, color: 'var(--success)' },
    { label: 'Sales', value: 15, color: 'var(--warning)' },
  ];

  const total = chartData.reduce((acc, d) => acc + d.value, 0);
  const size = 180;
  const center = size / 2;
  const radius = 55;
  const circumference = 2 * Math.PI * radius;

  let accumulatedAngle = 0;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '24px', flexWrap: 'wrap' }}>
      <div style={{ width: `${size}px`, height: `${size}px`, position: 'relative' }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
          {chartData.map((d, index) => {
            const angle = (d.value / total) * 360;
            const strokeDashoffset = circumference - (d.value / total) * circumference;
            const rotation = accumulatedAngle;
            accumulatedAngle += angle;

            return (
              <circle
                key={index}
                cx={center}
                cy={center}
                r={radius}
                fill="transparent"
                stroke={d.color}
                strokeWidth="14"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                transform={`rotate(${rotation} ${center} ${center})`}
                strokeLinecap="round"
                style={{
                  transition: 'stroke-dashoffset 0.5s ease',
                  cursor: 'pointer',
                }}
              />
            );
          })}
        </svg>

        {/* Centered Total */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>{total}</span>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Allocated
          </span>
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {chartData.map((d, index) => (
          <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '20px', background: d.color }} />
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{d.label}</span>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginLeft: 'auto' }}>
              {Math.round((d.value / total) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const Heatmap: React.FC<{ data?: MaintenanceTicket[] }> = ({ data = [] }) => {
  const rows = 7;
  const cols = 15;
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Map tickets to reported dates
  const ticketCounts: { [dateStr: string]: number } = {};
  data.forEach((ticket) => {
    if (ticket.reportedDate) {
      ticketCounts[ticket.reportedDate] = (ticketCounts[ticket.reportedDate] || 0) + 1;
    }
  });

  // Establish a 15-week timeline ending on the current week.
  const today = new Date();
  const currentDayOfWeek = today.getDay(); // 0 is Sun, 1 is Mon, ..., 6 is Sat
  const dayOffset = currentDayOfWeek === 0 ? 6 : currentDayOfWeek - 1;

  // Monday of the current week
  const currentMonday = new Date(today);
  currentMonday.setDate(today.getDate() - dayOffset);
  currentMonday.setHours(0, 0, 0, 0);

  // Monday of 14 weeks ago (start of column 0)
  const startMonday = new Date(currentMonday);
  startMonday.setDate(currentMonday.getDate() - 14 * 7);

  const getCellColor = (val: number) => {
    if (val === 0) return 'rgba(255, 255, 255, 0.02)';
    if (val === 1) return 'rgba(124, 58, 237, 0.2)';
    if (val === 2) return 'rgba(124, 58, 237, 0.45)';
    if (val === 3) return 'rgba(124, 58, 237, 0.7)';
    return 'var(--primary)';
  };

  // Helper to format date relative to column and row indices
  const getCellDate = (c: number, r: number) => {
    const d = new Date(startMonday);
    d.setDate(startMonday.getDate() + c * 7 + r);
    return d;
  };

  const getMonthLabel = (colIndex: number) => {
    const d = new Date(startMonday);
    d.setDate(startMonday.getDate() + colIndex * 7);
    return d.toLocaleString('default', { month: 'short' });
  };

  // Select three evenly-spaced columns to show month labels (e.g., col 1, col 7, col 13)
  const label1 = getMonthLabel(1);
  const label2 = getMonthLabel(7);
  const label3 = getMonthLabel(13);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
      <div style={{ display: 'flex', gap: '10px' }}>
        {/* Days label */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', paddingTop: '20px' }}>
          {days.map((d, i) => (
            <span key={i} style={{ height: '14px', fontSize: '0.65rem', color: 'var(--text-muted)', lineHeight: '14px', textAlign: 'right', width: '25px', paddingRight: '4px' }}>
              {i % 2 === 0 ? d : ''}
            </span>
          ))}
        </div>

        {/* Heatmap grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {/* Top months label mock */}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-muted)', paddingBottom: '4px', paddingLeft: '2px', width: '266px' }}>
            <span>{label1}</span>
            <span>{label2}</span>
            <span>{label3}</span>
          </div>

          <div style={{ display: 'flex', gap: '4px' }}>
            {Array.from({ length: cols }).map((_, c) => (
              <div key={c} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {Array.from({ length: rows }).map((_, r) => {
                  const cellDate = getCellDate(c, r);
                  const dateStr = cellDate.toISOString().split('T')[0];
                  const count = ticketCounts[dateStr] || 0;
                  return (
                    <div
                      key={r}
                      style={{
                        width: '14px',
                        height: '14px',
                        borderRadius: '3px',
                        backgroundColor: getCellColor(count),
                        border: '1px solid rgba(255, 255, 255, 0.02)',
                        transition: 'var(--transition)',
                      }}
                      title={`${dateStr}: ${count} tickets`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.65rem', color: 'var(--text-muted)', alignSelf: 'flex-end', marginTop: '4px' }}>
        <span>Less</span>
        <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(255,255,255,0.02)' }} />
        <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(124, 58, 237, 0.2)' }} />
        <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(124, 58, 237, 0.45)' }} />
        <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(124, 58, 237, 0.7)' }} />
        <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'var(--primary)' }} />
        <span>More</span>
      </div>
    </div>
  );
};

// ==========================================
// 2. CALENDAR PLACEHOLDER (INTERACTIVE)
// ==========================================

export const BookingCalendar: React.FC = () => {
  const currentMonth = 'July 2026';
  const [selectedDay, setSelectedDay] = useState<number | null>(12);

  // Hardcode July 2026 (Starts on a Wednesday)
  const startDayOffset = 3; // Wednesday
  const totalDays = 31;
  const daysInMonth = Array.from({ length: totalDays }, (_, i) => i + 1);

  // Map of active bookings on specific July days
  // Day 12 -> b-1 (Conf Room Alpha)
  // Day 13 -> b-2 (3D Printer Lab)

  const getBookingsForDay = (day: number) => {
    if (day === 12) return [{ name: 'Room Alpha', time: '14:00', status: 'Confirmed' }];
    if (day === 13) return [{ name: 'Printer Lab', time: '09:00', status: 'Pending' }];
    if (day === 18) return [{ name: 'AR Glasses', time: '10:00', status: 'Confirmed' }];
    return [];
  };

  return (
    <div className="glass" style={{ padding: '20px', border: '1px solid rgba(255,255,255,0.06)' }}>
      {/* Calendar Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CalendarIcon size={16} style={{ color: 'var(--primary)' }} />
          <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>{currentMonth}</h4>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn-ghost" style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '4px', display: 'flex', borderRadius: '50%' }}><ChevronLeft size={16} /></button>
          <button className="btn-ghost" style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: '4px', display: 'flex', borderRadius: '50%' }}><ChevronRight size={16} /></button>
        </div>
      </div>

      {/* Weekdays */}
      <div className="calendar-grid" style={{ marginBottom: '8px' }}>
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, index) => (
          <div key={index} className="calendar-day header">
            {d}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="calendar-grid">
        {/* Fill in offsets */}
        {Array.from({ length: startDayOffset }).map((_, i) => (
          <div key={`offset-${i}`} className="calendar-day other-month">
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{28 + i}</span>
          </div>
        ))}

        {/* Actual Days */}
        {daysInMonth.map((day) => {
          const isSelected = selectedDay === day;
          const dayBookings = getBookingsForDay(day);

          return (
            <div
              key={day}
              className="calendar-day"
              onClick={() => setSelectedDay(day)}
              style={{
                border: isSelected ? '1px solid var(--primary)' : '1px solid rgba(255, 255, 255, 0.04)',
                background: isSelected ? 'rgba(124, 58, 237, 0.05)' : 'rgba(255, 255, 255, 0.01)',
                cursor: 'pointer',
                transition: 'var(--transition)',
              }}
            >
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: isSelected ? 700 : 500,
                  color: isSelected ? 'var(--primary)' : 'var(--text-primary)',
                }}
              >
                {day}
              </span>

              {/* Bookings pills */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', marginTop: '4px' }}>
                {dayBookings.map((b, idx) => (
                  <div
                    key={idx}
                    style={{
                      fontSize: '0.6rem',
                      padding: '2px 4px',
                      borderRadius: '3px',
                      background: b.status === 'Confirmed' ? 'var(--success-light)' : 'var(--warning-light)',
                      color: b.status === 'Confirmed' ? '#4ade80' : '#fbbf24',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    title={`${b.name} (${b.time})`}
                  >
                    {b.name}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ==========================================
// 3. KANBAN BOARD PLACEHOLDER (INTERACTIVE)
// ==========================================

export const KanbanBoard: React.FC = () => {
  const { maintenanceTickets, updateMaintenanceStatus } = useApp();

  const columns: { id: MaintenanceTicket['status']; label: string; color: string }[] = [
    { id: 'Pending', label: 'Pending Request', color: 'var(--text-muted)' },
    { id: 'Approved', label: 'Approved', color: 'var(--info)' },
    { id: 'Assigned', label: 'Assigned', color: 'var(--warning)' },
    { id: 'In Progress', label: 'In Progress', color: 'var(--primary)' },
    { id: 'Resolved', label: 'Resolved', color: 'var(--success)' },
  ];

  const advanceTicket = (ticketId: string, currentStatus: MaintenanceTicket['status']) => {
    const statusFlow: MaintenanceTicket['status'][] = ['Pending', 'Approved', 'Assigned', 'In Progress', 'Resolved'];
    const nextIdx = statusFlow.indexOf(currentStatus) + 1;
    if (nextIdx < statusFlow.length) {
      updateMaintenanceStatus(ticketId, statusFlow[nextIdx]);
    }
  };

  return (
    <div className="kanban-grid">
      {columns.map((col) => {
        const colTickets = maintenanceTickets.filter((t) => t.status === col.id);

        return (
          <div key={col.id} className="kanban-col">
            {/* Column Header */}
            <div className="kanban-col-header">
              <h4 style={{ fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: col.color }} />
                {col.label}
              </h4>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: '9999px' }}>
                {colTickets.length}
              </span>
            </div>

            {/* Column Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {colTickets.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px 10px', fontSize: '0.75rem', color: 'var(--text-muted)', border: '1px dashed rgba(255,255,255,0.03)', borderRadius: '6px' }}>
                  No items
                </div>
              ) : (
                colTickets.map((t) => (
                  <div key={t.id} className="kanban-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 600 }}>{t.id}</span>
                      <span style={{
                        fontSize: '0.6rem',
                        padding: '1px 5px',
                        borderRadius: '3px',
                        background: t.priority === 'High' ? 'var(--danger-light)' : t.priority === 'Medium' ? 'var(--warning-light)' : 'rgba(255,255,255,0.05)',
                        color: t.priority === 'High' ? '#f87171' : t.priority === 'Medium' ? '#fbbf24' : 'var(--text-secondary)',
                      }}>
                        {t.priority}
                      </span>
                    </div>

                    <h5 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
                      {t.assetName}
                    </h5>
                    
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', overflow: 'hidden', marginBottom: '12px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as const }}>
                      {t.issue}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '8px' }}>
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={10} /> {t.reportedDate}
                      </span>

                      {t.status !== 'Resolved' && (
                        <button
                          onClick={() => advanceTicket(t.id, t.status)}
                          style={{
                            background: 'rgba(124, 58, 237, 0.1)',
                            border: '1px solid rgba(124, 58, 237, 0.2)',
                            color: '#c084fc',
                            fontSize: '0.65rem',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontWeight: 600,
                            transition: 'var(--transition)',
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--primary)'; e.currentTarget.style.color = 'white'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(124, 58, 237, 0.1)'; e.currentTarget.style.color = '#c084fc'; }}
                        >
                          Next <ArrowRight size={10} />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ==========================================
// 4. TIMELINE PLACEHOLDER
// ==========================================

export const AllocationTimeline: React.FC<{ assetId?: string }> = (_props) => {
  // Mock timeline events for active asset logs
  const timelineEvents = [
    { title: 'Asset Registered', details: 'Added to inventory by System Administrator', date: '2025-10-15', icon: <Settings size={12} /> },
    { title: 'Allocated to User', details: 'Assigned to Alex Smith (Product Design)', date: '2025-10-16', icon: <User size={12} /> },
    { title: 'Transfer Requested', details: 'Requested transfer to John Doe by Alex Smith', date: '2026-07-10', icon: <Play size={12} /> },
  ];

  return (
    <div className="timeline-container">
      {timelineEvents.map((ev, index) => (
        <div key={index} className="timeline-item">
          <div
            style={{
              position: 'absolute',
              left: '-36px',
              top: '0px',
              width: '22px',
              height: '22px',
              borderRadius: '50%',
              background: 'var(--sidebar-bg)',
              border: '2px solid var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)',
            }}
          >
            {ev.icon}
          </div>

          <div style={{ marginLeft: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h5 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>{ev.title}</h5>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ev.date}</span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              {ev.details}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
