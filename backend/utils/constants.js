const USER_ROLES = {
  ADMINISTRATOR: 'Administrator',
  ASSET_MANAGER: 'Asset Manager',
  DEPARTMENT_HEAD: 'Department Head',
  EMPLOYEE: 'Employee',
};

const ASSET_STATUSES = {
  AVAILABLE: 'Available',
  ALLOCATED: 'Allocated',
  UNDER_MAINTENANCE: 'Under Maintenance',
  RETIRED: 'Retired',
};

const BOOKING_STATUSES = {
  UPCOMING: 'Upcoming',
  ONGOING: 'Ongoing',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  CONFIRMED: 'Confirmed',
  PENDING: 'Pending',
};

const REQUEST_STATUSES = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  TRANSFERRED: 'Transferred',
};

module.exports = { USER_ROLES, ASSET_STATUSES, BOOKING_STATUSES, REQUEST_STATUSES };
