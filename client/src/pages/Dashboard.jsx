import { useState } from 'react';
import { Activity, Bug, Leaf, ScanLine, Sprout } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ScanCard from '../components/ScanCard.jsx';
import { ButtonLink, Card, EmptyState, ErrorState, PageTitle, Skeleton } from '../components/ui.jsx';
import { useApi } from '../hooks/useApi.js';
import { useAuth } from '../context/AuthContext.jsx';
import { shortDay } from '../lib/format.js';

const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
const COLORS = { total: '#166534', diseased: '#dc2626', healthy: '#16a34a', grid: '#e7e5e4', axis: '#78716c' };

function StatCard({ icon: Icon, label, value, tone, note }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="font-medium text-stone-600">{label}</p>
        <span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
      </div>
      <p className="mt-3 font-display text-4xl font-bold text-stone-900">{value}</p>
      {note && <p className="mt-1 truncate text-sm text-stone-500">{note}</p>}
    </Card>
  );
}

function ChartCard({ title, children, action }) {
  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-semibold text-stone-900">{title}</h2>
        {action}
      </div>
      <div className="h-64">{children}</div>
    </Card>
  );
}

const tooltipStyle = { borderRadius: 12, border: '1px solid #e7e5e4', boxShadow: '0 8px 24px -12px rgba(0,0,0,.2)' };

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}</div>
      <div className="grid gap-6 lg:grid-cols-2"><Skeleton className="h-80" /><Skeleton className="h-80" /></div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [days, setDays] = useState(7);
  const { data, loading, error, retry } = useApi('/dashboard/stats', { days, tz: TZ });
  const firstName = user?.name?.split(' ')[0];

  const header = (
    <PageTitle title={`Hello, ${firstName}`} subtitle="Here is how your crops are doing."
      action={<ButtonLink to="/scan"><ScanLine className="h-5 w-5" aria-hidden="true" /> New scan</ButtonLink>} />
  );

  if (loading && !data) return <>{header}<DashboardSkeleton /></>;
  if (error) return <>{header}<ErrorState message={error} onRetry={retry} /></>;
  if (!data.total) {
    return (
      <>
        {header}
        <EmptyState icon={Sprout} title="No scans yet" text="Scan your first leaf or fruit to see your crop health here."
          action={<ButtonLink to="/scan">Scan a plant</ButtonLink>} />
      </>
    );
  }

  const trend = data.trend.map((d) => ({ ...d, day: shortDay(d.date) }));

  return (
    <div className="space-y-6">
      {header}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Activity} label="Total scans" value={data.total} tone="bg-forest-100 text-forest-800" note={data.uncertain ? `${data.uncertain} not sure` : 'All time'} />
        <StatCard icon={Leaf} label="Healthy" value={data.healthy} tone="bg-green-100 text-green-700" />
        <StatCard icon={Bug} label="Diseased" value={data.diseased} tone="bg-red-100 text-red-700" />
        <StatCard icon={Sprout} label="Most common disease" value={data.mostCommonDisease?.count ?? 0} tone="bg-earth-100 text-earth-600"
          note={data.mostCommonDisease?.name || 'None found yet'} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Scans over time"
          action={
            <div className="flex rounded-xl bg-stone-100 p-1" role="group" aria-label="Time range">
              {[7, 30].map((d) => (
                <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}
                  className={`min-h-[36px] rounded-lg px-3 text-sm font-semibold ${days === d ? 'bg-white text-forest-800 shadow-soft' : 'text-stone-600'}`}>
                  {d} days
                </button>
              ))}
            </div>
          }>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend} margin={{ left: -20, right: 8, top: 8 }}>
              <defs>
                <linearGradient id="g-total" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={COLORS.total} stopOpacity={0.3} /><stop offset="1" stopColor={COLORS.total} stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid stroke={COLORS.grid} vertical={false} />
              <XAxis dataKey="day" tick={{ fill: COLORS.axis, fontSize: 12 }} tickLine={false} axisLine={false} minTickGap={16} />
              <YAxis allowDecimals={false} tick={{ fill: COLORS.axis, fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend iconType="circle" />
              <Area type="monotone" dataKey="total" name="All scans" stroke={COLORS.total} strokeWidth={2.5} fill="url(#g-total)" />
              <Area type="monotone" dataKey="diseased" name="Diseased" stroke={COLORS.diseased} strokeWidth={2} fill="transparent" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Health by crop">
          {data.byCrop.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byCrop} margin={{ left: -20, right: 8, top: 8 }}>
                <CartesianGrid stroke={COLORS.grid} vertical={false} />
                <XAxis dataKey="crop" tick={{ fill: COLORS.axis, fontSize: 12 }} tickLine={false} axisLine={false} interval={0} />
                <YAxis allowDecimals={false} tick={{ fill: COLORS.axis, fontSize: 12 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#f5f5f4' }} />
                <Legend iconType="circle" />
                <Bar dataKey="healthy" name="Healthy" stackId="a" fill={COLORS.healthy} />
                <Bar dataKey="diseased" name="Diseased" stackId="a" fill={COLORS.diseased} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="grid h-full place-items-center text-stone-500">No clear results yet.</p>
          )}
        </ChartCard>
      </div>

      <section aria-labelledby="recent-title">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="recent-title" className="font-display text-xl font-semibold text-stone-900">Recent scans</h2>
          <ButtonLink to="/history" variant="ghost">See all</ButtonLink>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {data.recent.map((scan) => <ScanCard key={scan.id} scan={scan} />)}
        </div>
      </section>
    </div>
  );
}
