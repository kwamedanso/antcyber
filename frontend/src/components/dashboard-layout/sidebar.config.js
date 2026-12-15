// config/sidebar.config.js

/**
 * Sidebar navigation tree, grouped into sections.
 *
 * Structure:
 *   [
 *     {
 *       section: 'People' | null,   // null = no header
 *       items: [ ... ]
 *     }
 *   ]
 *
 * Each item can declare:
 *   public: true                  → always visible
 *   resource + action             → single permission check
 *   any:    [[r, a], ...]         → user must have at least one
 *   all:    [[r, a], ...]         → user must have all
 *   children: [...]               → nested items (rendered collapsible)
 *   icon: string                  → key from iconMap.util.js
 *
 * IMPORTANT: resource/action strings must match exactly what your backend
 * seeds into the `permissions` table. A typo means the link silently hides.
 */
export const sidebarConfig = [
    {
        section: null,
        items: [
            {
                label: 'Dashboard',
                to: '/admin/dashboard',
                icon: 'dashboard',
                public: true
            },
            {
                label: 'My Profile',
                to: '/admin/profile',
                icon: 'user',
                public: true
            }
        ]
    },
    {
        section: "Workflows",
        items: [
            {
                label: "Projects",
                icon: "project_diagram",
                to: "/admin/projects",
                resource: "projects", 
                action: "view",
            },
            {
                label: "Tasks",
                icon: "tasks",
                to: "/admin/tasks",
                resource: "tasks", 
                action: "view",
            },
            {
                label: "Reports",
                to: "/admin/reports",
                icon: "report",
                resource: "reports",
                action: "view"
            }
        ]
    },
     {
        section: "Organization",
        items: [
            {
                label: "Staff Details",
                icon: "users",
                to: "/admin/staff",
                resource: "staff", 
                action: "view",
            },
            {
                label: "Organization Structure",
                icon: "org",
                to: "/admin/org-structure",
                any: [["org_units", "view"], ["staff", "view"], ["roles", "view"]],
            },
            {
                label: "Contact Messages",
                icon: "mail",
                to: "/admin/contact-messages",
                any: [["contact_messages", "view"], ["roles", "view"], ["staff", "view"]],
            },{
                label: "Attendance",
                icon: "attendance",
                resource: "attendance", 
                action: "view",
                children: [
                     {
                label: "My Attendance",
                icon: "my_attendance",
                to: "/admin/my-attendance/",
                resource: "attendance", 
                action: "view",
            }, 
             {
                label: "Staff Attendance",
                icon: "staff_attendance",
                to: "/admin/staff-attendance/",
                resource: "attendance", 
                action: "view_all",
            }
                ]
            }, 
            {
                label: "Leave Management",
                icon: "leave",
                children: [
                    {
                        label: "Staff Leave",
                        icon: "staff_leave",
                        to: "/admin/leave/requests",
                        resource: "leave_request",
                        action: "view_all",
                    },
                    {
                        label: "Leave Types",
                        icon: "leave_types",
                        to: "/admin/leave/types",
                        resource: "leave_type",
                        action: "view",
                    },
                    {
                        label: "Leave Balances",
                        icon: "leave_balances",
                        to: "/admin/leave/balances",
                        resource: "leave_balance",
                        action: "view_all",
                    },
                    {
                        label: "My Leave",
                        icon: "my_leave",
                        to: "/admin/leave/requests/my-leave",
                        any: [["leave_request", "view"], ["leave_request", "create"]],
                    },
                    {
                        label: "Public Holidays",
                        icon: "public_holidays",
                        to: "/admin/public-holidays",
                        resource: "leave_holiday",
                        action: "view",
                    }
                ]
            }
            
        ]
    },
    {
        section: "Access",
        items: [
            {
                label: "Roles & Permissions",
                icon: "shield",
                to: "/admin/roles",
                resource: "roles", 
                action: "view",
            },
            
        ]
    }
];