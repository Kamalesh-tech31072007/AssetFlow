const bcrypt = require('bcrypt');

const hash = (value) => bcrypt.hashSync(value, 10);

const departments = [
  { id: 1, name: 'Engineering', code: 'ENG', description: 'Product engineering' },
  { id: 2, name: 'Design', code: 'DSN', description: 'Product design' },
];

const users = [
  {
    id: 1,
    full_name: 'Alex Smith',
    email: 'alex@example.com',
    password_hash: hash('Password123'),
    role: 'Employee',
    department_id: 2,
    phone: '+1-555-0001',
    profile_photo: null,
    status: 'Active',
    is_verified: true,
  },
  {
    id: 2,
    full_name: 'Jordan Lee',
    email: 'jordan@example.com',
    password_hash: hash('Password123'),
    role: 'Asset Manager',
    department_id: 1,
    phone: '+1-555-0002',
    profile_photo: null,
    status: 'Active',
    is_verified: true,
  },
];

const assets = [
  { id: 1, name: 'MacBook Pro 16', category: 'Laptop', sku: 'LAP-001', purchase_date: '2025-01-10', cost: '3499.00', location: 'HQ - Floor 4', status: 'Allocated', assigned_to: 1, image_url: null },
  { id: 2, name: 'iPad Pro', category: 'Tablet', sku: 'TAB-002', purchase_date: '2025-03-01', cost: '1199.00', location: 'HQ - Floor 3', status: 'Available', assigned_to: null, image_url: null },
];

const allocations = [
  { id: 1, asset_id: 1, user_id: 1, allocated_date: '2025-01-12', due_date: '2027-01-12', status: 'Active', notes: 'Primary work device', created_at: '2025-01-12' },
];

const bookings = [
  { id: 1, resource_id: 'res-1', resource_name: 'Conference Room Alpha', user_id: 1, booking_date: '2026-07-13', start_time: '09:00', end_time: '10:00', purpose: 'Design review', status: 'Upcoming', created_at: '2026-07-10', updated_at: '2026-07-10' },
];

const maintenanceRequests = [
  { id: 1, asset_id: 1, asset_name: 'MacBook Pro 16', user_id: 1, issue: 'Keyboard intermittently misses input', priority: 'High', status: 'Pending', photo_url: null, reported_date: '2026-07-11', resolved_date: null, created_at: '2026-07-11' },
];

const transferRequests = [
  { id: 1, asset_id: 1, asset_name: 'MacBook Pro 16', from_user_id: 1, from_user_name: 'Alex Smith', to_user_id: 2, to_user_name: 'Jordan Lee', request_date: '2026-07-10', status: 'Pending', created_at: '2026-07-10' },
];

const returnRequests = [
  { id: 1, asset_id: 1, asset_name: 'MacBook Pro 16', user_id: 1, reason: 'Upgrading workstation', condition_notes: 'Good condition', photo_url: null, request_date: '2026-07-12', status: 'Pending', created_at: '2026-07-12' },
];

const notifications = [
  { id: 1, user_id: 1, title: 'Booking confirmed', message: 'Conference Room Alpha booking is confirmed.', type: 'booking', timestamp: 'Just now', is_read: false, created_at: '2026-07-12' },
  { id: 2, user_id: 1, title: 'Transfer update', message: 'Your transfer request is being reviewed.', type: 'allocation', timestamp: '2 hours ago', is_read: false, created_at: '2026-07-12' },
];

const getUserByEmail = (email) => users.find((user) => user.email.toLowerCase() === String(email).toLowerCase());
const getUserById = (id) => users.find((user) => user.id === Number(id));
const createUser = (payload) => {
  const user = {
    id: users.length + 1,
    full_name: payload.full_name,
    email: payload.email,
    password_hash: payload.password_hash,
    role: payload.role || 'Employee',
    department_id: payload.department_id || null,
    phone: payload.phone || null,
    profile_photo: payload.profile_photo || null,
    status: 'Active',
    is_verified: false,
  };
  users.push(user);
  return user;
};

const listMyAssets = (userId) => allocations.filter((allocation) => allocation.user_id === Number(userId)).map((allocation) => ({
  ...allocation,
  asset: assets.find((asset) => asset.id === allocation.asset_id),
}));

module.exports = {
  departments,
  users,
  assets,
  allocations,
  bookings,
  maintenanceRequests,
  transferRequests,
  returnRequests,
  notifications,
  getUserByEmail,
  getUserById,
  createUser,
  listMyAssets,
  hash,
};
