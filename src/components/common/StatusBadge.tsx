import React from 'react';

interface StatusBadgeProps {
  status: 'Available' | 'Allocated' | 'Under Maintenance' | 'Retired' | 'Active' | 'Returned' | 'Overdue' | 'Confirmed' | 'Pending' | 'Cancelled' | 'Approved' | 'Rejected' | 'Resolved' | 'Assigned' | 'In Progress' | 'Transferred' | 'Upcoming' | 'Ongoing' | 'Completed';
  style?: React.CSSProperties;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, style }) => {
  const getStatusDetails = () => {
    switch (status) {
      case 'Available':
      case 'Active':
      case 'Confirmed':
      case 'Approved':
      case 'Resolved':
      case 'Transferred':
      case 'Completed':
        return {
          dotClass: 'active',
          label: status,
          textStyle: { color: '#4ade80', fontSize: '0.85rem', fontWeight: 500 },
        };
      case 'Under Maintenance':
      case 'Pending':
      case 'Assigned':
      case 'In Progress':
      case 'Upcoming':
      case 'Ongoing':
        return {
          dotClass: 'pending',
          label: status,
          textStyle: { color: '#fbbf24', fontSize: '0.85rem', fontWeight: 500 },
        };
      case 'Retired':
      case 'Overdue':
      case 'Cancelled':
      case 'Rejected':
        return {
          dotClass: 'danger',
          label: status,
          textStyle: { color: '#f87171', fontSize: '0.85rem', fontWeight: 500 },
        };
      default:
        return {
          dotClass: 'active',
          label: status,
          textStyle: { color: '#c084fc', fontSize: '0.85rem', fontWeight: 500 },
        };
    }
  };

  const details = getStatusDetails();

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', ...style }}>
      <span className={`status-dot ${details.dotClass}`} />
      <span style={details.textStyle}>{details.label}</span>
    </div>
  );
};
export default StatusBadge;
