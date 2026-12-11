import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, History as HistoryIcon, ScanLine } from 'lucide-react';
import ScanCard from '../components/ScanCard.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { Button, ButtonLink, EmptyState, ErrorState, PageTitle, Skeleton } from '../components/ui.jsx';
import { useApi } from '../hooks/useApi.js';
import { api, errorMessage } from '../api/client.js';

const STATUS_FILTERS = [
  { value: '', label: 'All' },
  { value: 'healthy', label: 'Healthy' },
  { value: 'diseased', label: 'Diseased' },
  { value: 'uncertain', label: 'Not sure' },
];
const PAGE_SIZE = 12;

export default function History() {
  // Filters live in the URL so they survive refresh and the back button.
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get('page')) || 1);
  const status = params.get('status') || '';
  const crop = params.get('crop') || '';
  const query = { page, limit: PAGE_SIZE, ...(status && { status }), ...(crop && { crop }) };
  const { data, meta, loading, error, retry } = useApi('/scans', query);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page');
    setParams(next);
  };

  const confirmDelete = async () => {
    setDeleting(true);
    setDeleteError('');
    try {
      await api.delete(`/scans/${toDelete.id}`);
      setToDelete(null);
      if (data.items.length === 1 && page > 1) update({ page: String(page - 1) });
      else retry();
    } catch (err) {
      setDeleteError(errorMessage(err));
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = Boolean(status || crop);

  return (
    <div>
      <PageTitle title="Scan history" subtitle={meta ? `${meta.total} scan${meta.total === 1 ? '' : 's'}` : 'All your past scans'}
        action={<ButtonLink to="/scan"><ScanLine className="h-5 w-5" aria-hidden="true" /> New scan</ButtonLink>} />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-1 overflow-x-auto rounded-2xl bg-white p-1 shadow-soft ring-1 ring-stone-900/5" role="group" aria-label="Filter by result">
          {STATUS_FILTERS.map((f) => (
            <button key={f.value} type="button" aria-pressed={status === f.value} onClick={() => update({ status: f.value })}
              className={`min-h-[44px] whitespace-nowrap rounded-xl px-4 font-semibold transition ${status === f.value ? 'bg-forest-700 text-white' : 'text-stone-600 hover:bg-stone-100'}`}>
              {f.label}
            </button>
          ))}
        </div>
        <label className="sr-only" htmlFor="crop-filter">Filter by crop</label>
        <select id="crop-filter" value={crop} onChange={(e) => update({ crop: e.target.value })}
          className="min-h-[48px] rounded-xl border border-stone-300 bg-white px-4 font-medium focus:border-forest-600 focus:outline-none focus:ring-4 focus:ring-forest-100 sm:w-56">
          <option value="">All crops</option>
          {(data?.crops || []).map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {deleteError && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 font-medium text-red-800">{deleteError}</p>}

      {loading && !data ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-72" />)}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : !data.items.length ? (
        filtered ? (
          <EmptyState icon={HistoryIcon} title="No scans match these filters" action={<Button variant="secondary" onClick={() => setParams({})}>Clear filters</Button>} />
        ) : (
          <EmptyState icon={ScanLine} title="No scans yet" text="Your first scan will show up here." action={<ButtonLink to="/scan">Scan a plant</ButtonLink>} />
        )
      ) : (
        <>
          <div className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${loading ? 'opacity-60' : ''}`}>
            {data.items.map((scan) => <ScanCard key={scan.id} scan={scan} onDelete={setToDelete} />)}
          </div>
          {meta.totalPages > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination">
              <Button variant="secondary" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })} aria-label="Previous page"><ChevronLeft className="h-5 w-5" /></Button>
              <span className="font-medium text-stone-700">Page {page} of {meta.totalPages}</span>
              <Button variant="secondary" disabled={page >= meta.totalPages} onClick={() => update({ page: String(page + 1) })} aria-label="Next page"><ChevronRight className="h-5 w-5" /></Button>
            </nav>
          )}
        </>
      )}

      <ConfirmModal open={Boolean(toDelete)} title="Delete this scan?" text="The photo and result will be removed for good." loading={deleting}
        onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
    </div>
  );
}
