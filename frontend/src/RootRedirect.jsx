import { Navigate } from 'react-router-dom';
import { useAuth } from './auth/AuthContext';
import { HOME_BY_ROLE } from './lib/roles';
import LoadingSpinner from './components/LoadingSpinner';

// Sends the user from "/" to their role's home, or to login.
export default function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner label="Loading..." />;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={HOME_BY_ROLE[user.role] || '/login'} replace />;
}
