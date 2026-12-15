INSERT INTO permissions (resource, action, display_name, category, description, module) VALUES
-- ============================================================================
-- projects
-- ============================================================================
('projects', 'view',   'View Projects',   'Projects', 'View project details and listings',                'projects'),
('projects', 'create', 'Create Projects', 'Projects', 'Create new projects',                              'projects'),
('projects', 'update', 'Update Projects', 'Projects', 'Edit project details such as name and description','projects'),
('projects', 'delete', 'Delete Projects', 'Projects', 'Delete projects and their associated data',         'projects'),

-- ============================================================================
-- tasks
-- ============================================================================
('tasks', 'view',   'View Tasks',   'Tasks', 'View task details and listings',                          'tasks'),
('tasks', 'create', 'Create Tasks', 'Tasks', 'Create new tasks within a project',                       'tasks'),
('tasks', 'update', 'Update Tasks', 'Tasks', 'Edit task details, priority, status, and due date',       'tasks'),
('tasks', 'delete', 'Delete Tasks', 'Tasks', 'Delete tasks from a project',                             'tasks'),
('tasks', 'assign', 'Assign Tasks', 'Tasks', 'Assign or unassign users to a task',                      'tasks'),

-- ============================================================================
-- task_assignees
-- ============================================================================
('task_assignees', 'view',   'View Task Assignees',   'Task Assignees', 'View users assigned to tasks',                'task_assignees'),
('task_assignees', 'create', 'Assign Task Assignees', 'Task Assignees', 'Assign users to tasks',                       'task_assignees'),
('task_assignees', 'delete', 'Remove Task Assignees', 'Task Assignees', 'Remove users from tasks',                     'task_assignees'),

-- ============================================================================
-- project_members
-- ============================================================================
('project_members', 'view',   'View Project Members',  'Project Members', 'View members of a project',                  'project_members'),
('project_members', 'create', 'Add Project Members',   'Project Members', 'Add users as members of a project',          'project_members'),
('project_members', 'delete', 'Remove Project Members','Project Members', 'Remove users from a project',                'project_members');



INSERT INTO permissions (resource, action, display_name, category, description, module) VALUES
-- ============================================================================
-- reports
-- ============================================================================
('reports', 'view',     'View Reports',      'Reports', 'View report details and listings',                              'reports'),
('reports', 'create',   'Create Reports',    'Reports', 'Create new reports in draft status',                           'reports'),
('reports', 'update',   'Update Reports',    'Reports', 'Edit report details such as title, summary, and recommendations','reports'),
('reports', 'delete',   'Delete Reports',    'Reports', 'Delete reports and their associated attachments',              'reports'),
('reports', 'submit',   'Submit Reports',    'Reports', 'Submit a draft report to the recipient',                       'reports'),
('reports', 'receive',  'Receive Reports',   'Reports', 'Mark a submitted report as received/acknowledged',             'reports'),

-- ============================================================================
-- report_attachments
-- ============================================================================
('report_attachments', 'view',   'View Report Attachments',   'Report Attachments', 'View and download files attached to reports',  'report_attachments'),
('report_attachments', 'create', 'Upload Report Attachments', 'Report Attachments', 'Upload new files to a report',                 'report_attachments'),
('report_attachments', 'delete', 'Delete Report Attachments', 'Report Attachments', 'Remove files attached to a report',            'report_attachments');

-- =============================================================================
-- staff
-- =============================================================================

INSERT INTO permissions (resource, action, display_name, category, description, module) VALUES
-- ============================================================================
-- staff
-- ============================================================================
('staff', 'view',   'View Staff',   'Staff', 'View staff details and listings',                'staff'),
('staff', 'create', 'Create Staff', 'Staff', 'Create new staff members',                           'staff'),
('staff', 'update', 'Update Staff', 'Staff', 'Edit staff details, such as name, contact, and role','staff'),
('staff', 'delete', 'Delete Staff', 'Staff', 'Delete staff members',                             'staff'),
('staff', 'toggle_portal_access', 'Toggle Staff Portal Access', 'Staff', 'Enable or disable staff portal access', 'staff');


-- =============================================================================
-- roles
-- =============================================================================

INSERT INTO permissions (resource, action, display_name, category, description, module) VALUES
-- ============================================================================
-- roles
-- ============================================================================
('roles', 'view',   'View Roles',   'Roles', 'View role details and listings',                'roles'),
('roles', 'create', 'Create Roles', 'Roles', 'Create new roles',                           'roles'),
('roles', 'update', 'Update Roles', 'Roles', 'Edit role details, such as name, and description','roles'),
('roles', 'delete', 'Delete Roles', 'Roles', 'Delete roles',                             'roles'),
('roles', 'assign', 'Assign Roles', 'Roles', 'Assign roles to staff',                        'roles'),
('roles', 'unassign', 'Unassign Roles', 'Roles', 'Unassign roles from staff',                  'roles');



INSERT INTO permissions (resource, action, display_name, category, description, module)
VALUES
-- Standard CRUD
('attendance', 'view', 'View Attendance Records', 'Attendance', 'View attendance records (own or scoped by role)', 'Attendance'),
('attendance', 'view_all', 'View All Attendance Records', 'Attendance', 'View attendance records for all staff across the organization', 'Attendance'),
('attendance', 'create', 'Create Attendance Record', 'Attendance', 'Manually create an attendance record on behalf of a staff member', 'Attendance'),
('attendance', 'update', 'Update Attendance Record', 'Attendance', 'Edit an existing attendance record (e.g., correct clock-in/out times)', 'Attendance'),
('attendance', 'delete', 'Delete Attendance Record', 'Attendance', 'Soft/hard delete an attendance record', 'Attendance');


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

-- ============================================================
-- CONTACT MESSAGES
-- ============================================================
INSERT INTO permissions (resource, action, display_name, category, description, module) VALUES
('contact_messages', 'view',   'View Contact Messages',   'Contact Messages', 'View inquiries submitted via the public contact form', 'Contact'),
('contact_messages', 'update', 'Update Contact Messages', 'Contact Messages', 'Update inquiry status and internal admin notes',       'Contact'),
('contact_messages', 'delete', 'Delete Contact Messages', 'Contact Messages', 'Delete contact inquiries',                             'Contact')
ON CONFLICT (resource, action) DO NOTHING;

-- ============================================================
-- ORGANIZATIONAL STRUCTURE (ORG UNITS & ASSIGNMENTS)
-- ============================================================
INSERT INTO permissions (resource, action, display_name, category, description, module) VALUES
('org_units', 'view',   'View Organization Units',   'Organization', 'View organizational hierarchy and unit memberships', 'Organization'),
('org_units', 'create', 'Create Organization Units', 'Organization', 'Create new tiers, divisions, departments, or units',  'Organization'),
('org_units', 'update', 'Update Organization Units', 'Organization', 'Edit organizational units and parent hierarchy',      'Organization'),
('org_units', 'delete', 'Delete Organization Units', 'Organization', 'Delete unused organizational units',                'Organization')
ON CONFLICT (resource, action) DO NOTHING;