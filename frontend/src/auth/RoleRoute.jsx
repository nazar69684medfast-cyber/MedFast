import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { HOME_BY_ROLE } from '../lib/roles';

// Restrict a branch of routes to specific roles.
export default function RoleRoute({ roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) {
    return <Navigate to={HOME_BY_ROLE[user.role] || '/login'} replace />;
  }
  return <Outlet />;
}
