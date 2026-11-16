import { useAuth } from '../../contexts/AuthContext';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { sessionStore } from '../../services/services';

export default function ProtectedRoute() {
  const { user } = useAuth();
  const location = useLocation();
  return user && sessionStore.read()?.token ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace state={{ from: location.pathname }} />
  );
}
