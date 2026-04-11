import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ role }: { role?: 'student' | 'instructor' }) {
  const { session, loading, role: userRole } = useAuth();

  if (loading) {
    return <div className="p-10 text-center">Loading...</div>;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (role && userRole && userRole !== role) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
