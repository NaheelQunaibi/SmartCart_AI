import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// role: optional ('CUSTOMER' | 'ADMIN'). Not logged in -> /login. Wrong role -> home.
export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}
