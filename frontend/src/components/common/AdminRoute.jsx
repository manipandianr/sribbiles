import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import DropletLoader from './DropletLoader';

export default function AdminRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <DropletLoader label="Verifying admin access..." />;
  if (!user || user.role !== 'admin') {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}
