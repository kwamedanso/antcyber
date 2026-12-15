CREATE TABLE leave_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(20) NOT NULL UNIQUE,           -- 'ANNUAL', 'SICK', 'MATERNITY'
    name VARCHAR(100) NOT NULL,
    is_paid BOOLEAN NOT NULL DEFAULT TRUE,
    requires_approval BOOLEAN NOT NULL DEFAULT TRUE,
    requires_document BOOLEAN NOT NULL DEFAULT FALSE,
    max_consecutive_days INT,
    min_notice_days INT NOT NULL DEFAULT 0,

    -- Entitlement / frequency
    entitlement_days NUMERIC(6, 2),             -- NULL = unlimited
    accrual_method VARCHAR(20) NOT NULL DEFAULT 'annual_grant'
        CHECK (accrual_method IN ('annual_grant', 'monthly_accrual', 'unlimited')),
    carryover_allowed BOOLEAN NOT NULL DEFAULT FALSE,
    max_carryover_days NUMERIC(6, 2),
    reset_frequency VARCHAR(20) NOT NULL DEFAULT 'yearly'
        CHECK (reset_frequency IN ('yearly', 'monthly', 'quarterly', 'never')),

    -- Eligibility
    min_service_months INT NOT NULL DEFAULT 0,
    employment_types VARCHAR(30) NOT NULL DEFAULT 'full_time' CHECK (employment_types IN ('full_time', 'part_time', 'contract', 'internship', 'national_service')),
    gender_restriction VARCHAR(10)
        CHECK (gender_restriction IN ('male', 'female') OR gender_restriction IS NULL),

    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. One row per staff per leave type per period (tracks balance)
CREATE TABLE leave_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    staff_id VARCHAR(25) NOT NULL REFERENCES staffs(staff_id) ON DELETE CASCADE,
    leave_type_id UUID NOT NULL REFERENCES leave_types(id) ON DELETE CASCADE,
    period_start DATE NOT NULL,                 -- e.g. 2026-01-01
    period_end DATE NOT NULL,                   -- e.g. 2026-12-31

    entitlement_days NUMERIC(6, 2) NOT NULL DEFAULT 0,
    carried_over_days NUMERIC(6, 2) NOT NULL DEFAULT 0,
    used_days NUMERIC(6, 2) NOT NULL DEFAULT 0,
    pending_days NUMERIC(6, 2) NOT NULL DEFAULT 0,
    adjustment_days NUMERIC(6, 2) NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_balance UNIQUE (staff_id, leave_type_id, period_start)
);

CREATE INDEX idx_leave_balances_staff ON leave_balances(staff_id);

-- 3. Requests (with inline approval info)
CREATE TABLE leave_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    staff_id VARCHAR(25) NOT NULL REFERENCES staffs(staff_id) ON DELETE CASCADE,
    leave_type_id UUID NOT NULL REFERENCES leave_types(id) ON DELETE RESTRICT,
    balance_id UUID REFERENCES leave_balances(id) ON DELETE SET NULL,

    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_half_day BOOLEAN NOT NULL DEFAULT FALSE,
    half_day_period VARCHAR(10)
        CHECK (half_day_period IN ('am', 'pm') OR half_day_period IS NULL),
    total_days NUMERIC(6, 2) NOT NULL,

    reason TEXT,
    document_url TEXT,

    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('draft', 'pending', 'approved', 'rejected', 'cancelled')),

    reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    review_notes TEXT,
    requested_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_date_range CHECK (end_date >= start_date)
);

CREATE INDEX idx_leave_requests_staff  ON leave_requests(staff_id);
CREATE INDEX idx_leave_requests_status ON leave_requests(status);

-- 4. Public holidays (needed for working-day calc)
CREATE TABLE public_holidays (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL,
    holiday_date DATE NOT NULL,
    country_code VARCHAR(5) NOT NULL DEFAULT 'GH',
    CONSTRAINT unique_holiday UNIQUE (holiday_date, country_code)
);




-- ============================================================
-- LEAVE TYPES
-- ============================================================
INSERT INTO permissions (resource, action, display_name, category, description, module) VALUES
('leave_type', 'view',     'View Leave Types',      'Leave Management', 'View list and details of leave types',              'Leave'),
('leave_type', 'create',   'Create Leave Type',     'Leave Management', 'Create a new leave type',                           'Leave'),
('leave_type', 'update',   'Update Leave Type',     'Leave Management', 'Edit leave type configuration',                     'Leave'),
('leave_type', 'delete',   'Delete Leave Type',     'Leave Management', 'Soft/hard delete a leave type',                     'Leave'),
('leave_type', 'activate', 'Activate Leave Type',   'Leave Management', 'Set a leave type as active',                        'Leave'),
('leave_type', 'deactivate','Deactivate Leave Type','Leave Management', 'Set a leave type as inactive (no new requests)',    'Leave')
ON CONFLICT (resource, action) DO NOTHING;

-- ============================================================
-- LEAVE BALANCES
-- ============================================================
INSERT INTO permissions (resource, action, display_name, category, description, module) VALUES
('leave_balance', 'view',       'View Leave Balances',       'Leave Management', 'View own or assigned staff leave balances',            'Leave'),
('leave_balance', 'view_all',   'View All Leave Balances',   'Leave Management', 'View leave balances for all staff members',            'Leave'),
('leave_balance', 'create',     'Create Leave Balance',      'Leave Management', 'Create a leave balance record for a staff member',     'Leave'),
('leave_balance', 'update',     'Update Leave Balance',      'Leave Management', 'Edit entitlement, carry-over, or adjustments',         'Leave'),
('leave_balance', 'adjust',     'Adjust Leave Balance',      'Leave Management', 'Apply manual adjustment to a leave balance',           'Leave'),
('leave_balance', 'delete',     'Delete Leave Balance',      'Leave Management', 'Delete a leave balance record',                        'Leave'),
('leave_balance', 'recalculate','Recalculate Balances',      'Leave Management', 'Trigger recalculation of balances for a period',       'Leave')
ON CONFLICT (resource, action) DO NOTHING;

-- ============================================================
-- LEAVE REQUESTS
-- ============================================================
INSERT INTO permissions (resource, action, display_name, category, description, module) VALUES
('leave_request', 'view',       'View Leave Requests',       'Leave Management', 'View own leave requests',                              'Leave'),
('leave_request', 'view_all',   'View All Leave Requests',   'Leave Management', 'View leave requests from all staff',                   'Leave'),
('leave_request', 'create',     'Create Leave Request',      'Leave Management', 'Submit a new leave request',                           'Leave'),
('leave_request', 'update',     'Update Leave Request',      'Leave Management', 'Edit a draft or pending leave request',                'Leave'),
('leave_request', 'cancel',     'Cancel Leave Request',      'Leave Management', 'Cancel a submitted leave request',                     'Leave'),
('leave_request', 'delete',     'Delete Leave Request',      'Leave Management', 'Delete a draft or cancelled leave request',            'Leave'),
('leave_request', 'approve',    'Approve Leave Request',     'Leave Management', 'Approve a pending leave request',                      'Leave'),
('leave_request', 'reject',     'Reject Leave Request',      'Leave Management', 'Reject a pending leave request',                       'Leave')
ON CONFLICT (resource, action) DO NOTHING;

-- ============================================================
-- PUBLIC HOLIDAYS
-- ============================================================
INSERT INTO permissions (resource, action, display_name, category, description, module) VALUES
('leave_holiday', 'view',     'View Public Holidays',    'Leave Management', 'View list of public holidays',                       'Leave'),
('leave_holiday', 'create',   'Create Public Holiday',   'Leave Management', 'Add a public holiday',                               'Leave'),
('leave_holiday', 'update',   'Update Public Holiday',   'Leave Management', 'Edit a public holiday',                              'Leave'),
('leave_holiday', 'delete',   'Delete Public Holiday',   'Leave Management', 'Remove a public holiday',                            'Leave')
ON CONFLICT (resource, action) DO NOTHING;



-- Task Deadline Extension Migration
ALTER TABLE tasks
    ADD COLUMN IF NOT EXISTS original_due_date DATE;

CREATE TABLE IF NOT EXISTS task_extension_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    requested_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    current_due_date DATE NOT NULL,
    requested_due_date DATE NOT NULL,
    reason TEXT NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),

    reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    review_notes TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_extension_date_forward CHECK (requested_due_date > current_due_date)
);

CREATE INDEX IF NOT EXISTS idx_task_ext_task ON task_extension_requests(task_id);
CREATE INDEX IF NOT EXISTS idx_task_ext_status ON task_extension_requests(status);
CREATE INDEX IF NOT EXISTS idx_task_ext_requested_by ON task_extension_requests(requested_by);
CREATE UNIQUE INDEX IF NOT EXISTS idx_task_ext_one_pending
    ON task_extension_requests(task_id)
    WHERE status = 'pending';


CREATE TABLE IF NOT EXISTS contact_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    service_interest VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,

    status VARCHAR(30) NOT NULL DEFAULT 'new'
        CHECK (status IN ('new', 'in_progress', 'resolved', 'archived')),
    admin_notes TEXT,
    responded_by UUID REFERENCES users(id) ON DELETE SET NULL,
    responded_at TIMESTAMPTZ,
    ip_address INET,
    user_agent TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON contact_messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_messages_email ON contact_messages(email);

INSERT INTO permissions (resource, action, display_name, category, description, module) VALUES
('contact_messages', 'view',   'View Contact Messages',   'Contact Messages', 'View inquiries submitted via the public contact form', 'Contact'),
('contact_messages', 'update', 'Update Contact Messages', 'Contact Messages', 'Update inquiry status and internal admin notes',       'Contact'),
('contact_messages', 'delete', 'Delete Contact Messages', 'Contact Messages', 'Delete contact inquiries',                             'Contact')
ON CONFLICT (resource, action) DO NOTHING;

INSERT INTO permissions (resource, action, display_name, category, description, module) VALUES
('org_units', 'view',   'View Organization Units',   'Organization', 'View organizational hierarchy and unit memberships', 'Organization'),
('org_units', 'create', 'Create Organization Units', 'Organization', 'Create new tiers, divisions, departments, or units',  'Organization'),
('org_units', 'update', 'Update Organization Units', 'Organization', 'Edit organizational units and parent hierarchy',      'Organization'),
('org_units', 'delete', 'Delete Organization Units', 'Organization', 'Delete unused organizational units',                'Organization')
ON CONFLICT (resource, action) DO NOTHING;


CREATE TABLE org_units (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(30) UNIQUE NOT NULL,          -- e.g., 'MGMT', 'STAFF', 'FIN-DIV', 'ENG-DEPT'
    name VARCHAR(150) NOT NULL,               -- e.g., 'Management Unit', 'Staff Unit', 'Finance Division'
    unit_type VARCHAR(30) NOT NULL
        CHECK (unit_type IN ('tier', 'division', 'department', 'unit')),
    parent_id UUID REFERENCES org_units(id) ON DELETE RESTRICT,
    description TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Prevent direct self-parenting
    CONSTRAINT chk_org_units_no_self_parent CHECK (id <> parent_id)
);

CREATE INDEX idx_org_units_parent_id ON org_units(parent_id);
CREATE INDEX idx_org_units_unit_type ON org_units(unit_type);

CREATE TABLE staff_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    staff_id UUID NOT NULL REFERENCES staffs(id) ON DELETE CASCADE,
    org_unit_id UUID NOT NULL REFERENCES org_units(id) ON DELETE RESTRICT,
    reports_to_staff_id UUID REFERENCES staffs(id) ON DELETE SET NULL,

    is_primary BOOLEAN NOT NULL DEFAULT TRUE,
    is_unit_lead BOOLEAN NOT NULL DEFAULT FALSE, -- e.g., Division Head / Department Lead
    effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
    effective_to DATE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_by UUID REFERENCES users(id) ON DELETE SET NULL,

    CONSTRAINT chk_staff_assignments_dates
        CHECK (effective_to IS NULL OR effective_to >= effective_from),
    CONSTRAINT chk_staff_assignments_no_self_report
        CHECK (reports_to_staff_id IS NULL OR reports_to_staff_id <> staff_id)
);

-- Enforce only one active primary assignment per staff member
CREATE UNIQUE INDEX uq_staff_one_active_primary
    ON staff_assignments (staff_id)
    WHERE is_primary = TRUE AND effective_to IS NULL;

CREATE INDEX idx_staff_assignments_org_unit ON staff_assignments(org_unit_id);
CREATE INDEX idx_staff_assignments_manager ON staff_assignments(reports_to_staff_id);