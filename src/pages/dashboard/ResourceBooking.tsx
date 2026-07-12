import React, { useState } from 'react';
import { useApp, Booking } from '../../context/AppContext';
import { Card } from '../../components/common/Card';
import { Table } from '../../components/common/Table';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { BookingCalendar } from '../../components/common/VisualPlaceholders';
import { Calendar, Plus, Clock, Info } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const bookingSchema = z.object({
  resourceId: z.string().min(1, 'Please select a resource.'),
  date: z.string().min(1, 'Please select a date.'),
  startTime: z.string().min(1, 'Please select a start time.'),
  endTime: z.string().min(1, 'Please select an end time.'),
  purpose: z.string().min(3, 'Purpose must be at least 3 characters.'),
}).refine(data => data.endTime > data.startTime, {
  message: 'End time must be after start time.',
  path: ['endTime'],
});

type BookingFormValues = z.infer<typeof bookingSchema>;

export const ResourceBooking: React.FC = () => {
  const { bookings, createBooking, currentUser } = useApp();
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);

  // React Hook Form
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      resourceId: 'res-1',
      date: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      endTime: '10:00',
      purpose: '',
    },
  });

  const getResourceName = (id: string): string => {
    switch (id) {
      case 'res-1': return 'Conference Room Alpha';
      case 'res-2': return '3D Printer Lab';
      case 'res-3': return 'Virtual Reality Test Rig';
      default: return 'General Hardware Testing Suite';
    }
  };

  const onSubmit = async (values: BookingFormValues) => {
    try {
      const resourceName = getResourceName(values.resourceId);
      await createBooking({
        resourceId: values.resourceId,
        resourceName,
        userId: currentUser?.id || '',
        date: values.date,
        startTime: values.startTime,
        endTime: values.endTime,
        purpose: values.purpose,
      });

      alert('Resource booking reservation request submitted successfully.');
      setIsBookModalOpen(false);
      reset();
    } catch (err: any) {
      alert('Failed to reserve resource: ' + err.message);
    }
  };

  // Get today's bookings for the daily space timeline
  const todayStr = new Date().toISOString().split('T')[0];
  const todayBookings = bookings
    .filter((b) => b.date === todayStr && b.status !== 'Cancelled')
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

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
            {bookings.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No bookings available.
              </div>
            ) : (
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
            )}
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
              {todayBookings.length === 0 ? (
                <div style={{ padding: '24px 10px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.8rem', background: 'rgba(255,255,255,0.01)', borderRadius: '8px', border: '1px dashed rgba(255,255,255,0.05)' }}>
                  No bookings scheduled for today.
                </div>
              ) : (
                todayBookings.map((b) => (
                  <div key={b.id} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: '75px', fontFamily: 'monospace' }}>
                      {b.startTime} - {b.endTime}
                    </span>
                    <div style={{ flex: 1, minHeight: '32px', background: 'var(--primary-light)', border: '1px solid var(--primary)', borderRadius: '6px', padding: '6px 12px', fontSize: '0.75rem', color: 'white', fontWeight: 600 }}>
                      {b.userName}: {b.purpose} ({b.resourceName})
                    </div>
                  </div>
                ))
              )}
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
            <Button variant="primary" onClick={handleSubmit(onSubmit)} isLoading={isSubmitting}>Request Booking</Button>
          </>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Resource Selection */}
          <div className="form-group">
            <label className="form-label" htmlFor="booking-resource">Select Shared Resource</label>
            <select
              id="booking-resource"
              {...register('resourceId')}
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
              {...register('date')}
              className="form-input"
            />
            {errors.date && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.date.message}</p>}
          </div>

          {/* Time row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="booking-start">Start Time</label>
              <input
                id="booking-start"
                type="time"
                {...register('startTime')}
                className="form-input"
              />
              {errors.startTime && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.startTime.message}</p>}
            </div>
            
            <div className="form-group">
              <label className="form-label" htmlFor="booking-end">End Time</label>
              <input
                id="booking-end"
                type="time"
                {...register('endTime')}
                className="form-input"
              />
              {errors.endTime && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.endTime.message}</p>}
            </div>
          </div>

          {/* Purpose */}
          <div className="form-group">
            <label className="form-label" htmlFor="booking-purpose">Booking Purpose Description</label>
            <textarea
              id="booking-purpose"
              rows={3}
              placeholder="Provide a summary of the booking requirements..."
              {...register('purpose')}
              className="form-input"
              style={{ resize: 'none' }}
            />
            {errors.purpose && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>{errors.purpose.message}</p>}
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ResourceBooking;
