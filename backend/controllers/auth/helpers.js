// controllers/auth/_helpers.js
// Shared utilities for auth controllers.
// Keep this file tiny — if it grows, promote it to utils/.

// Known service error codes -> HTTP status + message.
// (Your service currently throws { statusCode }, but this future-proofs
//  against services switching to `code`-based errors.)
const SERVICE_ERROR_MAP = {
    USER_NOT_FOUND: { status: 404, message: 'User not found.' },
    USER_ALREADY_DEACTIVATED: { status: 400, message: 'User is already deactivated.' },
    USER_ALREADY_ACTIVE: { status: 400, message: 'User is already active.' }
};

// Resolves the acting admin's ID from the request.
// Prefers req.user.id (set by auth middleware).
const getActorId = (req) =>
    req.user?.id || req.user?.userId || null;

// Maps a thrown service error to a consistent HTTP response.
// Returns true if it was handled, false if the caller should `next(error)`.
const handleServiceError = (error, res) => {
    if (error.statusCode) {
        res.status(error.statusCode).json({
            success: false,
            code: error.code || 'REQUEST_FAILED',
            message: error.message
        });
        return true;
    }

    const mapped = SERVICE_ERROR_MAP[error.code];
    if (mapped) {
        res.status(mapped.status).json({
            success: false,
            code: error.code,
            message: mapped.message
        });
        return true;
    }

    return false;
};

// Lightweight UUID v1–v5 check. Prevents a DB round-trip on obvious bad input.
const isValidUuid = (value) =>
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

module.exports = { SERVICE_ERROR_MAP, getActorId, handleServiceError, isValidUuid };