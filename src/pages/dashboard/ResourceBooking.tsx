import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { BookingCalendar } from '../../components/common/VisualPlaceholders';
import { Plus, Clock, Info, CalendarClock, XCircle } from 'lucide-react';

export const ResourceBooking: React.FC = () => {
  const { bookings, createBooking, updateBooking, currentUser } = useApp();
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [resourceId, setResourceId] = useState('res-1');
  const [resourceName, setResourceName] = useState('Conference Room Alpha');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [purpose, setPurpose] = useState('');
  const [feedback, setFeedback] = useState('');

  const myBookings = useMemo(() => bookings.filter((booking) => booking.userId === currentUser?.id), [bookings, currentUser?.id]);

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
      setFeedback('Please complete all booking fields before submitting.');
      return;
    }

    if (startTime >= endTime) {
      setFeedback('End time must be later than start time.');
      return;
    }

    const overlapping = bookings.some((booking) => booking.resourceId === resourceId && booking.date === date && booking.status !== 'Cancelled' && !(endTime <= booking.startTime || startTime >= booking.endTime));
    if (overlapping) {
      setFeedback('That time slot is already reserved. Please choose another window.');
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

    setFeedback('Booking request created successfully.');
    setIsBookModalOpen(false);
    setDate('');
    setStartTime('');
    setEndTime('');
    setPurpose('');
  };

  const handleCancel = (bookingId: string) => {
    updateBooking(bookingId, { status: 'Cancelled' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Resource Booking</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Reserve rooms, vehicles, and equipment with clear employee-only booking controls.</p>
        </div>
        <Button variant="primary" onClick={() => setIsBookModalOpen(true)} leftIcon={<Plus size={16} />}>
          Reserve Resource
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <BookingCalendar />

          <Card title="My Bookings" subtitle="Your own reservations and current status.">
            <Table
              columns={[
                { header: 'Resource', accessor: 'resourceName' },
                { header: 'Date', accessor: 'date' },
                { header: 'Time', accessor: (row) => `${row.startTime} - ${row.endTime}` },
                { header: 'Purpose', accessor: 'purpose' },
                { header: 'Status', accessor: (row) => <StatusBadge status={row.status} /> },
                {
                  header: 'Actions',
                  accessor: (row) => (
                    row.status !== 'Cancelled' ? (
                      <Button variant="ghost" size="sm" onClick={() => handleCancel(row.id)} leftIcon={<XCircle size={14} />}>Cancel</Button>
                    ) : <span style={{ color: 'var(--text-muted)' }}>Cancelled</span>
                  ),
                },
              ]}
              data={myBookings}
              emptyMessage="You have no active bookings yet."
            />
          </Card>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <Card title="Workspace Guidelines" subtitle="Policies that apply to employee bookings.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                <Info size={16} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
                <p>Conference rooms can be booked in maximum blocks of <strong>2.5 hours</strong> per day.</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <Info size={16} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
                <p>Overlapping reservations are prevented automatically to protect shared availability.</p>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <Info size={16} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: '2px' }} />
                <p>Bookings can be cancelled before start time to keep schedules accurate.</p>
              </div>
            </div>
          </Card>

          <Card title="Today’s Timeline" subtitle="A quick view of the active booking window.">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: '40px' }}>09:00</span>
                <div style={{ flex: 1, height: '32px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', padding: '6px 12px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Available</div>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: '40px' }}>12:00</span>
                <div style={{ flex: 1, height: '32px', background: 'var(--primary-light)', border: '1px solid var(--primary)', borderRadius: '6px', padding: '6px 12px', fontSize: '0.75rem', color: 'white', fontWeight: 600 }}>Your booking window</div>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: '40px' }}>14:00</span>
                <div style={{ flex: 1, height: '32px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '6px', padding: '6px 12px', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Available</div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Modal isOpen={isBookModalOpen} onClose={() => setIsBookModalOpen(false)} title="Schedule Resource Booking" footer={<><Button variant="secondary" onClick={() => setIsBookModalOpen(false)}>Cancel</Button><Button variant="primary" onClick={handleBookingSubmit}>Request Booking</Button></>}>
        <form onSubmit={handleBookingSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {feedback && <div style={{ padding: '10px 12px', borderRadius: '8px', background: 'rgba(124,58,237,0.08)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{feedback}</div>}
          <div className="form-group">
            <label className="form-label" htmlFor="booking-resource">Select Shared Resource</label>
            <select id="booking-resource" value={resourceId} onChange={(e) => handleResourceChange(e.target.value)} className="form-input" style={{ background: 'var(--sidebar-bg)' }}>
              <option value="res-1">Conference Room Alpha</option>
              <option value="res-2">3D Printer Lab</option>
              <option value="res-3">Virtual Reality Test Rig</option>
              <option value="res-4">General Hardware Testing Suite</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="booking-date">Reservation Date</label>
            <input id="booking-date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} className="form-input" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="booking-start">Start Time</label>
              <input id="booking-start" type="time" required value={startTime} onChange={(e) => setStartTime(e.target.value)} className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="booking-end">End Time</label>
              <input id="booking-end" type="time" required value={endTime} onChange={(e) => setEndTime(e.target.value)} className="form-input" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="booking-purpose">Booking Purpose Description</label>
            <textarea id="booking-purpose" required rows={3} placeholder="Provide a summary of the booking requirements..." value={purpose} onChange={(e) => setPurpose(e.target.value)} className="form-input" style={{ resize: 'none' }} />
          </div>
        </form>
      </Modal>
    </div>
  );
};
export default ResourceBooking;
