import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Info, Leaf, ScanLine, ShieldCheck, Stethoscope, Trash2 } from 'lucide-react';
import { Button, ButtonLink, Card, ConfidenceBar, ErrorState, Skeleton, StatusBadge } from '../components/ui.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import InfectionViewer from '../components/InfectionViewer.jsx';
import { useApi } from '../hooks/useApi.js';
import { api, errorMessage } from '../api/client.js';
import { formatDateTime } from '../lib/format.js';

const PHOTO_TIPS = ['Take the photo in good daylight', 'Move close so one plant, leaf, fruit, or vegetable fills the photo', 'Hold steady so the photo is not blurry', 'Use a plain background if you can'];
const SEVERITY = { mild: 'Mild', moderate: 'Moderate', severe: 'Severe' };

function List({ items, empty = 'No information available.' }) {
  if (!items?.length) return <p className="text-stone-500">{empty}</p>;
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-stone-700">
          <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-forest-500" aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function GuidanceTabs({ scan }) {
  const healthy = scan.status === 'healthy';
  const tabs = healthy
    ? [{ id: 'care', label: 'Care tips', icon: Leaf, body: <List items={scan.prevention} /> }]
    : [
        { id: 'symptoms', label: 'Symptoms', icon: Stethoscope, body: <List items={scan.symptoms} /> },
        { id: 'prevention', label: 'Prevention', icon: ShieldCheck, body: <List items={scan.prevention} /> },
        {
          id: 'treatment',
          label: 'Treatment',
          icon: Leaf,
          body: (
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h4 className="mb-3 font-semibold text-forest-800">Organic</h4>
                <List items={scan.treatment?.organic} />
              </div>
              <div>
                <h4 className="mb-3 font-semibold text-earth-600">Chemical</h4>
                <List items={scan.treatment?.chemical} />
              </div>
            </div>
          ),
        },
      ];
  const [active, setActive] = useState(tabs[0].id);
  const current = tabs.find((t) => t.id === active) || tabs[0];

  return (
    <Card className="p-4 sm:p-6">
      {tabs.length > 1 && (
        <div role="tablist" aria-label="Guidance" className="mb-5 flex overflow-x-auto border-b border-stone-200">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" role="tab" aria-selected={active === id} onClick={() => setActive(id)}
              className={`-mb-px flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap border-b-2 px-1 text-[15px] font-semibold transition sm:flex-none sm:px-3 sm:text-base ${active === id ? 'border-forest-700 text-forest-800' : 'border-transparent text-stone-500 hover:text-stone-900'}`}>
              <Icon className="hidden h-4 w-4 sm:block" aria-hidden="true" />{label}
            </button>
          ))}
        </div>
      )}
      {tabs.length === 1 && <h3 className="mb-4 font-display text-lg font-semibold">{current.label}</h3>}
      <div role="tabpanel">{current.body}</div>
    </Card>
  );
}

function ResultSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-2" aria-busy="true">
      <Skeleton className="aspect-[4/3] w-full" />
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  );
}

export default function ScanResult() {
  const { id } = useParams();
  const navigate = useNavigate();
  const passed = useLocation().state?.scan;
  const fetched = useApi(passed?.id === id ? null : `/scans/${id}`);
  const scan = passed?.id === id ? passed : fetched.data?.scan;
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const remove = async () => {
    setDeleting(true);
    try {
      await api.delete(`/scans/${id}`);
      navigate('/history', { replace: true });
    } catch (err) {
      setDeleteError(errorMessage(err));
      setDeleting(false);
      setConfirm(false);
    }
  };

  if (!scan && fetched.loading) return <ResultSkeleton />;
  if (!scan) return <ErrorState message={fetched.error || 'Scan not found'} onRetry={fetched.retry} />;

  const uncertain = scan.status === 'uncertain';
  const unsupportedSubject = scan.isPlant === false;
  const hasInfectionMap = scan.isPlant === true && scan.status === 'diseased' && Boolean(scan.infectedRegions?.length);

  return (
    <div>
      <button type="button" onClick={() => navigate(-1)} className="mb-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2 font-medium text-stone-600 hover:text-stone-900">
        <ArrowLeft className="h-5 w-5" aria-hidden="true" /> Back
      </button>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          {hasInfectionMap ? (
            <InfectionViewer scan={scan} />
          ) : (
            <img src={scan.imageUrl} alt={`Scanned ${scan.crop}`} className="aspect-[4/3] w-full rounded-lg bg-stone-100 object-cover" />
          )}
          <p className="mt-2 text-sm text-stone-500">Scanned on {formatDateTime(scan.createdAt)}</p>
        </div>

        <div className="min-w-0 space-y-6">
          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={scan.status} />
              {!unsupportedSubject && SEVERITY[scan.severity] && (
                <span className="rounded-full bg-stone-100 px-3 py-1 text-sm font-medium text-stone-700">Severity: {SEVERITY[scan.severity]}</span>
              )}
              {hasInfectionMap && scan.infectedAreaPercent > 0 && (
                <span className="rounded-full bg-red-50 px-3 py-1 text-sm font-medium text-red-700 ring-1 ring-inset ring-red-200">
                  Infected area: ~{scan.infectedAreaPercent}%
                </span>
              )}
            </div>
            <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-earth-500">{scan.crop}</p>
            <h1 className="font-display text-3xl font-bold text-stone-900">
              {unsupportedSubject ? 'Unsupported photo' : uncertain ? 'We are not sure' : scan.diseaseName}
            </h1>
            {scan.description && <p className="mt-3 text-stone-700">{scan.description}</p>}
            <div className="mt-5"><ConfidenceBar value={scan.confidence} status={scan.status} /></div>

            {!unsupportedSubject && scan.top3?.length > 0 && (
              <div className="mt-6">
                <h2 className="text-sm font-semibold text-stone-700">Top 3 possibilities</h2>
                <ol className="mt-2 divide-y divide-stone-100 rounded-xl ring-1 ring-stone-200">
                  {scan.top3.map((t, i) => (
                    <li key={`${t.name}-${i}`} className="flex items-center justify-between gap-3 px-4 py-2.5">
                      <span className="text-stone-800"><span className="mr-2 text-stone-400">{i + 1}.</span>{t.name}</span>
                      <span className="font-semibold text-stone-900">{t.confidence}%</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </Card>

          {unsupportedSubject ? (
            <Card className="border-l-4 border-amber-500 p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-stone-900">
                <AlertCircle className="h-5 w-5 text-amber-600" aria-hidden="true" /> Please upload a plant, leaf, fruit, or vegetable photo
              </h2>
              <p className="mt-2 text-stone-700">
                We could not identify a plant or produce item in this photo, so no disease analysis, infected area, or heatmap was shown.
              </p>
              <ul className="mt-3 space-y-2 text-stone-700">{PHOTO_TIPS.map((t) => <li key={t}>• {t}</li>)}</ul>
            </Card>
          ) : uncertain ? (
            <Card className="border-l-4 border-amber-500 p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-stone-900">
                <AlertCircle className="h-5 w-5 text-amber-600" aria-hidden="true" /> Please try a clearer photo
              </h2>
              <ul className="mt-3 space-y-2 text-stone-700">{PHOTO_TIPS.map((t) => <li key={t}>• {t}</li>)}</ul>
            </Card>
          ) : (
            <GuidanceTabs scan={scan} />
          )}

          <p className="flex gap-3 border-l-4 border-earth-400 py-1 pl-4 text-sm text-stone-700">
            <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            This advice is general and made by AI. For severe cases, please talk to your local agricultural officer before using any chemical.
          </p>

          {deleteError && <p role="alert" className="text-sm font-medium text-red-700">{deleteError}</p>}
          <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
            <ButtonLink to="/scan" className="text-lg"><ScanLine className="h-5 w-5" aria-hidden="true" /> Scan another</ButtonLink>
            <Button variant="secondary" onClick={() => setConfirm(true)}><Trash2 className="h-5 w-5" aria-hidden="true" /> Delete</Button>
          </div>
        </div>
      </div>

      <ConfirmModal open={confirm} title="Delete this scan?" text="The photo and result will be removed for good." loading={deleting} onConfirm={remove} onCancel={() => setConfirm(false)} />
    </div>
  );
}
