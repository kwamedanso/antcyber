const { query } = require('../utils/database/connection');
const { getUserPermissions } = require('../services/auth/auth.service');

/**
 * Pure helper: checks whether a permission map ({ [resource]: string[] })
 * grants `(resource, action)`.
 */
const hasPermission = (permissions, resource, action) => {
    if (!permissions || !resource || !action) return false;
    const actions = permissions[resource];
    return Array.isArray(actions) && actions.includes(action);
};

/**
 * Loads `req.user.permissions` (via auth.service.getUserPermissions) and
 * `req.user.staff_id` (from `staffs`) once per request and caches them on `req.user`.
 */
const loadUserAccess = async (req) => {
    const userId = req.user?.userId;
    if (!userId) return null;

    const tasks = [];

    if (req.user.permissions === undefined) {
        tasks.push(
            getUserPermissions(userId).then((perms) => {
                req.user.permissions = perms || {};
            })
        );
    }

    if (req.user.staff_id === undefined) {
        tasks.push(
            query(`SELECT staff_id FROM staffs WHERE user_id = $1 LIMIT 1`, [userId]).then(
                (res) => {
                    req.user.staff_id = res.rows[0]?.staff_id || null;
                }
            )
        );
    }

    if (tasks.length > 0) {
        await Promise.all(tasks);
    }

    return req.user;
};

/**
 * Attaches `req.user.permissions` and `req.user.staff_id` without blocking.
 * Useful when an endpoint is accessible to any authenticated user for their own
 * records, while controllers check elevated permissions (e.g. `view_all`).
 */
const attachUserAccess = async (req, res, next) => {
    try {
        if (!req.user?.userId) {
            return res.status(401).json({
                success: false,
                code: 'UNAUTHENTICATED',
                message: 'Authentication required.',
            });
        }
        await loadUserAccess(req);
        return next();
    } catch (error) {
        return next(error);
    }
};

/**
 * Middleware factory: requires a single `(resource, action)` permission.
 */
const requirePermission = (resource, action) => {
    return async (req, res, next) => {
        try {
            if (!req.user?.userId) {
                return res.status(401).json({
                    success: false,
                    code: 'UNAUTHENTICATED',
                    message: 'Authentication required.',
                });
            }

            await loadUserAccess(req);

            if (!hasPermission(req.user.permissions, resource, action)) {
                return res.status(403).json({
                    success: false,
                    code: 'FORBIDDEN',
                    message: `Missing required permission: ${resource}:${action}`,
                });
            }

            return next();
        } catch (error) {
            return next(error);
        }
    };
};

/**
 * Middleware factory: requires AT LEAST ONE of the given `[resource, action]` pairs.
 */
const requireAnyPermission = (pairs = []) => {
    return async (req, res, next) => {
        try {
            if (!req.user?.userId) {
                return res.status(401).json({
                    success: false,
                    code: 'UNAUTHENTICATED',
                    message: 'Authentication required.',
                });
            }

            await loadUserAccess(req);

            const allowed =
                Array.isArray(pairs) &&
                pairs.some(([resource, action]) =>
                    hasPermission(req.user.permissions, resource, action)
                );

            if (!allowed) {
                return res.status(403).json({
                    success: false,
                    code: 'FORBIDDEN',
                    message: 'You do not have permission to perform this action.',
                });
            }

            return next();
        } catch (error) {
            return next(error);
        }
    };
};

/**
 * Middleware factory: requires ALL of the given `[resource, action]` pairs.
 */
const requireAllPermissions = (pairs = []) => {
    return async (req, res, next) => {
        try {
            if (!req.user?.userId) {
                return res.status(401).json({
                    success: false,
                    code: 'UNAUTHENTICATED',
                    message: 'Authentication required.',
                });
            }

            await loadUserAccess(req);

            const allowed =
                Array.isArray(pairs) &&
                pairs.length > 0 &&
                pairs.every(([resource, action]) =>
                    hasPermission(req.user.permissions, resource, action)
                );

            if (!allowed) {
                return res.status(403).json({
                    success: false,
                    code: 'FORBIDDEN',
                    message: 'You do not have permission to perform this action.',
                });
            }

            return next();
        } catch (error) {
            return next(error);
        }
    };
};

module.exports = {
    hasPermission,
    loadUserAccess,
    attachUserAccess,
    requirePermission,
    requireAnyPermission,
    requireAllPermissions,
};
