import React, { useState } from 'react';
import { useApp, Booking } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import { StatusBadge } from '../../components/common/StatusBadge';
import { BookingCalendar } from '../../components/common/VisualPlaceholders';
import { Calendar, Plus, Clock, Info } from 'lucide-react';

export const ResourceBooking: React.FC = () => {
  const { bookings, createBooking, currentUser } = useApp();
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  
  // Booking Form State
  const [resourceId, setResourceId] = useState('res-1');
  const [resourceName, setResourceName] = useState('Conference Room Alpha');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [purpose, setPurpose] = useState('');

  const handleResourceChange = (val: string) => {
    setResourceId(val);
    if (val === 'res-1') setResourceName('Conference Room Alpha');
    else if (val === 'res-2') setResourceName('3D Printer Lab');
    else if (val === 'res-3') setResourceName('Virtual Reality Test Rig');
    else setResourceName('General Hardware Testing Suite');
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !startTime || !endTime || !purpose) {
      alert('Please fill out all booking details.');
      return;
    }

    createBooking({
      resourceId,
      resourceName,
      userId: currentUser?.id || 'u-1',
      date,
      startTime,
      endTime,
      purpose,
    });

    alert('Resource booking reservation request submitted successfully.');
    setIsBookModalOpen(false);
    setDate('');
    setStartTime('');
    setEndTime('');
    setPurpose('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Shared Resource Bookings</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Schedule and manage reservations for conference rooms, prototyping labs, and specialized test rigs.</p>
        </div>
        <Button variant="primary" onClick={() => setIsBookModalOpen(true)} leftIcon={<Plus size={16} />}>
          Reserve Resource
        </Button>
      </div>

      {/* Main Layout Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px', alignItems: 'start' }}>
        
        {/* Calendar and bookings list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Calendar Widget */}
          <BookingCalendar />

          {/* Bookings Table */}
          <Card title="Active Reservations Directory" subtitle="Current schedule listings for physical spaces and corporate assets.">
            <Table
              columns={[
                { header: 'Resource Item', accessor: 'resourceName' },
                { header: 'Reserved By', accessor: 'userName' },
                { header: 'Schedule Date', accessor: 'date' },
                {
                  header: 'Time Window',
                  accessor: (row) => (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem' }}>
                      <Clock size={12} style={{ color: 'var(--primary)' }} />
                      {row.startTime} - {row.endTime}
                    </span>
                  ),
                },
                {
                  header: 'Purpose / Sync',
                  accessor: 'purpose',
                },
                {
                  header: 'Approval',
                  accessor: (row) => <StatusBadge status={row.status} />,
                },
              ]}
              data={bookings}
            />
          </Card>
        </div>

        {/* Info modules card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <Card title="Workspace Guidelines" subtitle="Policies regarding physical facility usage.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <Info size={16} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
                <p>Conference rooms can be reserved in maximum blocks of <strong>2.5 hours</strong> per day per department.</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <Info size={16} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
                <p>Specialized hardware rigs require approval check-outs from the <strong>Asset Manager</strong> prior to use.</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <Info size={16} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
                <p>Clean down protocols are mandated for the 3D Printer Lab. Discrepancies will be reported in the next audit cycle.</p>
              </div>
            </div>
          </Card>

          {/* Timeline Placeholder */}
          <Card title="Daily Space Timeline" subtitle="Visual booking blocks for today.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Simple visual blocks representing daily scheduling timeline */}
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: '40px' }}>09:00</span>
                <div style={{ flex: 1, height: '32px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', padding: '6px 12px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  Awaiting Reservations
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: '40px' }}>12:00</span>
                <div style={{ flex: 1, height: '32px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', padding: '6px 12px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  Awaiting Reservations
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: '40px' }}>14:00</span>
                <div style={{ flex: 1, height: '32px', background: 'var(--primary-light)', border: '1px solid var(--primary)', borderRadius: '6px', padding: '6px 12px', fontSize: '0.75rem', color: 'white', fontWeight: 600 }}>
                  John Doe: Q3 Planning Sync (Conf Room Alpha)
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: '40px' }}>16:00</span>
                <div style={{ flex: 1, height: '32px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', padding: '6px 12px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  Awaiting Reservations
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Booking Modal */}
      <Modal
        isOpen={isBookModalOpen}
        onClose={() => setIsBookModalOpen(false)}
        title="Schedule Resource Booking"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsBookModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleBookingSubmit}>Request Booking</Button>
          </>
        }
      >
        <form onSubmit={handleBookingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Resource Selection */}
          <div className="form-group">
            <label className="form-label" htmlFor="booking-resource">Select Shared Resource</label>
            <select
              id="booking-resource"
              value={resourceId}
              onChange={(e) => handleResourceChange(e.target.value)}
              className="form-input"
              style={{ background: 'var(--sidebar-bg)' }}
            >
              <option value="res-1">Conference Room Alpha</option>
              <option value="res-2">3D Printer Lab</option>
              <option value="res-3">Virtual Reality Test Rig</option>
              <option value="res-4">General Hardware Testing Suite</option>
            </select>
          </div>

          {/* Date */}
          <div className="form-group">
            <label className="form-label" htmlFor="booking-date">Reservation Date</label>
            <input
              id="booking-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="form-input"
            />
          </div>

          {/* Time row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="booking-start">Start Time</label>
              <input
                id="booking-start"
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="form-input"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label" htmlFor="booking-end">End Time</label>
              <input
                id="booking-end"
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          {/* Purpose */}
          <div className="form-group">
            <label className="form-label" htmlFor="booking-purpose">Booking Purpose Description</label>
            <textarea
              id="booking-purpose"
              required
              rows={3}
              placeholder="Provide a summary of the booking requirements..."
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="form-input"
              style={{ resize: 'none' }}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default ResourceBooking;
