import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import usePermissions from '../hooks/usePermissions';
import Loader from '../components/loader/Loader';

const Authorize = ({
  allowedRoles = [],
  resource,
  action,
  any = [],
  all = [],
  redirectTo = '/admin/dashboard',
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

  const userRoleNames = Array.isArray(auth?.roles)
    ? auth.roles.map((r) => (typeof r === 'string' ? r : r?.name)).filter(Boolean)
    : [];

  const roleAllowed =
    !allowedRoles?.length ||
    allowedRoles.some((role) => userRoleNames.includes(role));

  let permissionAllowed = true;
  if (resource && action) {
    permissionAllowed = has(resource, action);
  } else if (Array.isArray(all) && all.length > 0) {
    permissionAllowed = hasAll(all);
  } else if (Array.isArray(any) && any.length > 0) {
    permissionAllowed = hasAny(any);
  }

  if (!roleAllowed || !permissionAllowed) {
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
};

export default Authorize;
