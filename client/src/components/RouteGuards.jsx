import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { WakeBanner } from './Layout.jsx';

function FullPageLoader() {
  return (
    <div className="grid min-h-screen place-items-center">
      <WakeBanner />
      <Loader2 className="h-8 w-8 animate-spin text-forest-700" aria-label="Loading" />
    </div>
  );
}

/** Only logged-in users. Remembers where they wanted to go. */
export function ProtectedRoute() {
  const { user, checking } = useAuth();
  const location = useLocation();
  if (checking) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

/** Login/Register: logged-in users go straight to the dashboard. */
export function PublicOnlyRoute() {
  const { user, checking } = useAuth();
  if (checking) return <FullPageLoader />;
  if (user) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
