// controllers/leave/_helpers.js
const { hasPermission } = require('../../middleware/rbac');

/**
 * Builds the "requesting user" object consumed by leave controllers and service.
 * Expects `authenticateToken` + `rbac` middleware (`requirePermission` /
 * `requireAnyPermission` / `attachUserAccess`) to have populated `req.user`.
 */
const buildRequestingUser = (req) => {
  const permissions = req.user?.permissions || {};
  const canViewAllRequests = hasPermission(permissions, 'leave_request', 'view_all');
  const canViewAllBalances = hasPermission(permissions, 'leave_balance', 'view_all');
  const canApprove = hasPermission(permissions, 'leave_request', 'approve');
  const canReject = hasPermission(permissions, 'leave_request', 'reject');
  const canAdjustBalance =
    hasPermission(permissions, 'leave_balance', 'adjust') ||
    hasPermission(permissions, 'leave_balance', 'update');

  return {
    id: req.user?.userId,
    staff_id: req.user?.staff_id || null,
    permissions,
    can_view_all: canViewAllRequests,
    can_view_all_balances: canViewAllBalances,
    can_approve_leave: canApprove,
    can_reject_leave: canReject,
    can_review_leave: canApprove || canReject,
    can_adjust_balance: canAdjustBalance,
    can_manage_leave: canViewAllRequests || canApprove || canReject || canAdjustBalance,
  };
};

/**
 * Builds the public document URL from an uploaded multer file.
 * Mirrors the reports pattern (files served from /public/uploads/...).
 */
const buildDocumentUrl = (file) => {
  if (!file) return null;
  return `/public/uploads/leaves/${file.filename}`;
};

const isOwner = (req, resourceStaffId) =>
  Boolean(req.user?.staff_id) && req.user.staff_id === resourceStaffId;

module.exports = { buildRequestingUser, buildDocumentUrl, isOwner };