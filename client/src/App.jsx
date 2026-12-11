import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { ProtectedRoute, PublicOnlyRoute } from './components/RouteGuards.jsx';
import Landing from './pages/Landing.jsx';
import { Login, Register } from './pages/Auth.jsx';
import NotFound from './pages/NotFound.jsx';
import { Skeleton } from './components/ui.jsx';

// Logged-in pages load on demand (Dashboard pulls in the chart library).
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));
const NewScan = lazy(() => import('./pages/NewScan.jsx'));
const ScanResult = lazy(() => import('./pages/ScanResult.jsx'));
const History = lazy(() => import('./pages/History.jsx'));

const PageFallback = () => (
  <div className="space-y-4" aria-busy="true">
    <Skeleton className="h-9 w-56" />
    <Skeleton className="h-64 w-full" />
  </div>
);

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          {[
            ['/dashboard', <Dashboard key="d" />],
            ['/scan', <NewScan key="n" />],
            ['/scans/:id', <ScanResult key="r" />],
            ['/history', <History key="h" />],
          ].map(([path, el]) => (
            <Route key={path} path={path} element={<Suspense fallback={<PageFallback />}>{el}</Suspense>} />
          ))}
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
