import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FiLock, FiArrowLeft } from 'react-icons/fi';
import useAuth from '../hooks/useAuth';
import usePermissions from '../hooks/usePermissions';
import Loader from '../components/loader/Loader';

const AccessDenied = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
      }}
    >
      <div
        style={{
          maxWidth: '420px',
          width: '100%',
          background: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '12px',
          padding: '2rem',
          textAlign: 'center',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)',
        }}
      >
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            background: '#fee2e2',
            color: '#dc2626',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1rem',
          }}
        >
          <FiLock size={22} />
        </div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#111827', marginBottom: '0.5rem' }}>
          Access Denied
        </h2>
        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1.5rem', lineHeight: 1.5 }}>
          You do not have permission to view this page. Contact an administrator if you believe this is an error.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={() => navigate(-1)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.375rem',
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: '1px solid #d1d5db',
              background: '#ffffff',
              color: '#374151',
              fontSize: '0.875rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            <FiArrowLeft size={14} />
            Go Back
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/dashboard', { replace: true })}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: 'none',
              background: '#111827',
              color: '#ffffff',
              fontSize: '0.875rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Route guard that restricts access based on `auth.permissions`.
 * Supports both `<Route element={<RequirePermission ... />} />` (via <Outlet />)
 * and wrapping children directly (`<RequirePermission ...><Page /></RequirePermission>`).
 */
const RequirePermission = ({
  resource,
  action,
  any = [],
  all = [],
  redirectTo = null,
  children = null,
}) => {
  const { auth, loading } = useAuth();
  const { has, hasAny, hasAll } = usePermissions();
  const location = useLocation();

  if (loading) {
    return <Loader />;
  }

  if (!auth?.accessToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  let isAllowed = false;
  if (resource && action) {
    isAllowed = has(resource, action);
  } else if (Array.isArray(all) && all.length > 0) {
    isAllowed = hasAll(all);
  } else if (Array.isArray(any) && any.length > 0) {
    isAllowed = hasAny(any);
  }

  if (!isAllowed) {
    if (redirectTo) {
      return <Navigate to={redirectTo} state={{ from: location }} replace />;
    }
    return <AccessDenied />;
  }

  return children ?? <Outlet />;
};

export default RequirePermission;
