-- ============================================================
-- AssetFlow Enterprise ERP — PostgreSQL Schema
-- ============================================================
-- Run: psql -U postgres -d assetflow -f schema.sql
-- All timestamps are stored in UTC.
-- Soft delete is via deleted_at IS NULL / IS NOT NULL checks.
-- ============================================================

-- Enable pgcrypto for UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── ENUM TYPES ────────────────────────────────────────────

CREATE TYPE user_role AS ENUM ('ADMIN', 'EMPLOYEE', 'ASSET_MANAGER', 'DEPARTMENT_HEAD');
CREATE TYPE user_status AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');
CREATE TYPE asset_status AS ENUM ('AVAILABLE', 'ALLOCATED', 'UNDER_MAINTENANCE', 'RETIRED', 'DISPOSED');
CREATE TYPE allocation_status AS ENUM ('ACTIVE', 'RETURNED', 'OVERDUE');
CREATE TYPE transfer_status AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED');
CREATE TYPE booking_status AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED');
CREATE TYPE maintenance_priority AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE maintenance_status AS ENUM ('PENDING', 'APPROVED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');
CREATE TYPE audit_status AS ENUM ('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');
CREATE TYPE notification_type AS ENUM ('SYSTEM', 'BOOKING', 'MAINTENANCE', 'ALLOCATION', 'TRANSFER', 'AUDIT', 'ROLE_CHANGE');

-- ─── 1. ORGANIZATIONS ──────────────────────────────────────

CREATE TABLE IF NOT EXISTS organizations (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(255) NOT NULL,
  domain        VARCHAR(255) UNIQUE,
  logo_url      TEXT,
  address       TEXT,
  phone         VARCHAR(50),
  email         VARCHAR(255),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at    TIMESTAMPTZ
);

CREATE INDEX idx_organizations_domain ON organizations(domain) WHERE deleted_at IS NULL;

-- ─── 2. DEPARTMENTS ────────────────────────────────────────

CREATE TABLE IF NOT EXISTS departments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  name            VARCHAR(255) NOT NULL,
  description     TEXT,
  head_user_id    UUID,                    -- filled after users table is created
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ,
  UNIQUE (organization_id, name)
);

CREATE INDEX idx_departments_org ON departments(organization_id) WHERE deleted_at IS NULL;

-- ─── 3. USERS ──────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,
  department_id   UUID REFERENCES departments(id) ON DELETE SET NULL,
  first_name      VARCHAR(100) NOT NULL,
  last_name       VARCHAR(100) NOT NULL,
  email           VARCHAR(255) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  role            user_role NOT NULL DEFAULT 'EMPLOYEE',
  status          user_status NOT NULL DEFAULT 'ACTIVE',
  otp_code        VARCHAR(10),
  otp_expires_at  TIMESTAMPTZ,
  otp_verified    BOOLEAN NOT NULL DEFAULT FALSE,
  last_login_at   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ
);

CREATE UNIQUE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_role ON users(role) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_org ON users(organization_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_users_department ON users(department_id) WHERE deleted_at IS NULL;

-- Back-fill the departments.head_user_id foreign key
ALTER TABLE departments ADD CONSTRAINT fk_dept_head
  FOREIGN KEY (head_user_id) REFERENCES users(id) ON DELETE SET NULL;

-- ─── 4. ASSET CATEGORIES ───────────────────────────────────

CREATE TABLE IF NOT EXISTS asset_categories (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  name            VARCHAR(255) NOT NULL,
  description     TEXT,
  sku_prefix      VARCHAR(50),
  total_units     INT NOT NULL DEFAULT 0,
  allocated_units INT NOT NULL DEFAULT 0,
  available_units INT NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ,
  UNIQUE (organization_id, name)
);

CREATE INDEX idx_asset_categories_org ON asset_categories(organization_id) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS department_assets (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  department_id   UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  category_id     UUID NOT NULL REFERENCES asset_categories(id) ON DELETE CASCADE,
  allocated_units INT NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (department_id, category_id)
);

CREATE INDEX idx_department_assets_dept ON department_assets(department_id);
CREATE INDEX idx_department_assets_category ON department_assets(category_id);

-- ─── 5. ASSETS ─────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS assets (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  category_id     UUID REFERENCES asset_categories(id) ON DELETE SET NULL,
  name            VARCHAR(255) NOT NULL,
  sku             VARCHAR(100) NOT NULL,
  description     TEXT,
  purchase_date   DATE,
  purchase_cost   NUMERIC(12, 2),
  location        VARCHAR(255),
  serial_number   VARCHAR(255),
  qr_code         VARCHAR(255),
  status          asset_status NOT NULL DEFAULT 'AVAILABLE',
  assigned_to     UUID REFERENCES users(id) ON DELETE SET NULL,
  image_url       TEXT,
  warranty_expiry DATE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ,
  UNIQUE (organization_id, sku)
);

CREATE INDEX idx_assets_org ON assets(organization_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_assets_status ON assets(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_assets_assigned ON assets(assigned_to) WHERE deleted_at IS NULL;
CREATE INDEX idx_assets_category ON assets(category_id) WHERE deleted_at IS NULL;

-- ─── 6. ALLOCATIONS ────────────────────────────────────────

CREATE TABLE IF NOT EXISTS allocations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id        UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  allocated_by    UUID REFERENCES users(id) ON DELETE SET NULL,
  allocated_date  DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date        DATE,
  return_date     DATE,
  status          allocation_status NOT NULL DEFAULT 'ACTIVE',
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_allocations_asset ON allocations(asset_id);
CREATE INDEX idx_allocations_user ON allocations(user_id);
CREATE INDEX idx_allocations_status ON allocations(status);

-- ─── 7. TRANSFER REQUESTS ──────────────────────────────────

CREATE TABLE IF NOT EXISTS transfer_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id        UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  from_user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  to_user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  requested_by    UUID REFERENCES users(id) ON DELETE SET NULL,
  approved_by     UUID REFERENCES users(id) ON DELETE SET NULL,
  status          transfer_status NOT NULL DEFAULT 'PENDING',
  reason          TEXT,
  reviewed_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_transfers_asset ON transfer_requests(asset_id);
CREATE INDEX idx_transfers_status ON transfer_requests(status);
CREATE INDEX idx_transfers_from ON transfer_requests(from_user_id);
CREATE INDEX idx_transfers_to ON transfer_requests(to_user_id);

-- ─── 8. RESOURCE BOOKINGS ──────────────────────────────────

CREATE TABLE IF NOT EXISTS resource_bookings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id     VARCHAR(100) NOT NULL,       -- flexible: room ID, asset ID, etc.
  resource_name   VARCHAR(255) NOT NULL,
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  booking_date    DATE NOT NULL,
  start_time      TIME NOT NULL,
  end_time        TIME NOT NULL,
  purpose         TEXT,
  status          booking_status NOT NULL DEFAULT 'PENDING',
  approved_by     UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ,
  CONSTRAINT chk_booking_time CHECK (end_time > start_time)
);

CREATE INDEX idx_bookings_user ON resource_bookings(user_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_bookings_date ON resource_bookings(booking_date) WHERE deleted_at IS NULL;
CREATE INDEX idx_bookings_resource ON resource_bookings(resource_id) WHERE deleted_at IS NULL;

-- ─── 9. MAINTENANCE REQUESTS ───────────────────────────────

CREATE TABLE IF NOT EXISTS maintenance_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id        UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  reported_by     UUID REFERENCES users(id) ON DELETE SET NULL,
  assigned_to     UUID REFERENCES users(id) ON DELETE SET NULL,
  issue           TEXT NOT NULL,
  priority        maintenance_priority NOT NULL DEFAULT 'MEDIUM',
  status          maintenance_status NOT NULL DEFAULT 'PENDING',
  resolution_notes TEXT,
  reported_date   DATE NOT NULL DEFAULT CURRENT_DATE,
  resolved_date   DATE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at      TIMESTAMPTZ
);

CREATE INDEX idx_maintenance_asset ON maintenance_requests(asset_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_maintenance_status ON maintenance_requests(status) WHERE deleted_at IS NULL;
CREATE INDEX idx_maintenance_reported ON maintenance_requests(reported_by) WHERE deleted_at IS NULL;

-- ─── 10. AUDIT CYCLES ──────────────────────────────────────

CREATE TABLE IF NOT EXISTS audit_cycles (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id     UUID REFERENCES organizations(id) ON DELETE CASCADE,
  name                VARCHAR(255) NOT NULL,
  description         TEXT,
  start_date          DATE NOT NULL,
  end_date            DATE NOT NULL,
  status              audit_status NOT NULL DEFAULT 'SCHEDULED',
  conducted_by        UUID REFERENCES users(id) ON DELETE SET NULL,
  compliance_rate     NUMERIC(5, 2),
  discrepancies_count INT DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at          TIMESTAMPTZ,
  CONSTRAINT chk_audit_dates CHECK (end_date >= start_date)
);

CREATE INDEX idx_audit_cycles_org ON audit_cycles(organization_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_audit_cycles_status ON audit_cycles(status) WHERE deleted_at IS NULL;

-- ─── 11. AUDIT RECORDS ─────────────────────────────────────

CREATE TABLE IF NOT EXISTS audit_records (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cycle_id        UUID NOT NULL REFERENCES audit_cycles(id) ON DELETE CASCADE,
  asset_id        UUID NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  checked_by      UUID REFERENCES users(id) ON DELETE SET NULL,
  is_found        BOOLEAN NOT NULL DEFAULT TRUE,
  condition_notes TEXT,
  discrepancy     TEXT,
  checked_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_records_cycle ON audit_records(cycle_id);
CREATE INDEX idx_audit_records_asset ON audit_records(asset_id);

-- ─── 12. NOTIFICATIONS ─────────────────────────────────────

CREATE TABLE IF NOT EXISTS notifications (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title           VARCHAR(255) NOT NULL,
  message         TEXT NOT NULL,
  type            notification_type NOT NULL DEFAULT 'SYSTEM',
  is_read         BOOLEAN NOT NULL DEFAULT FALSE,
  related_id      UUID,             -- optional FK to any entity
  related_table   VARCHAR(100),     -- e.g. 'assets', 'transfer_requests'
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- ─── 13. ACTIVITY LOGS ─────────────────────────────────────

CREATE TABLE IF NOT EXISTS activity_logs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES users(id) ON DELETE SET NULL,
  user_email      VARCHAR(255),               -- snapshot in case user is deleted
  action          VARCHAR(255) NOT NULL,
  details         TEXT,
  ip_address      VARCHAR(50),
  user_agent      TEXT,
  entity_type     VARCHAR(100),               -- e.g. 'asset', 'user', 'booking'
  entity_id       UUID,                       -- ID of affected entity
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_logs_user ON activity_logs(user_id);
CREATE INDEX idx_logs_action ON activity_logs(action);
CREATE INDEX idx_logs_created ON activity_logs(created_at DESC);
CREATE INDEX idx_logs_entity ON activity_logs(entity_type, entity_id);

-- ─── UTILITY: Updated-at auto-trigger ──────────────────────

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all relevant tables
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'organizations', 'departments', 'users', 'asset_categories',
    'assets', 'allocations', 'transfer_requests', 'resource_bookings',
    'maintenance_requests', 'audit_cycles'
  ]
  LOOP
    EXECUTE format(
      'CREATE TRIGGER trg_%s_updated_at
       BEFORE UPDATE ON %s
       FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();',
      t, t
    );
  END LOOP;
END;
$$;
