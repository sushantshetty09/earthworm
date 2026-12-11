import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { StatusBadge } from './ui.jsx';
import { formatDate } from '../lib/format.js';

/** Small thumbnail URL from Cloudinary to save mobile data. */
export const thumb = (url, w = 480) => (url?.includes('/upload/') ? url.replace('/upload/', `/upload/c_fill,w_${w},h_${Math.round(w * 0.75)},q_auto,f_auto/`) : url);

export default function ScanCard({ scan, onDelete }) {
  return (
    <article className="group relative overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-stone-900/5 transition hover:-translate-y-0.5 hover:shadow-lift">
      <Link to={`/scans/${scan.id}`} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest-600">
        <div className="aspect-[4/3] overflow-hidden bg-stone-100">
          <img src={thumb(scan.imageUrl)} alt={`Photo of ${scan.crop}`} loading="lazy" width="480" height="360"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-medium uppercase tracking-wide text-earth-500">{scan.crop}</p>
              <h3 className="truncate font-display text-lg font-semibold text-stone-900">{scan.diseaseName}</h3>
            </div>
            <StatusBadge status={scan.status} className="shrink-0 !px-2.5 !text-xs" />
          </div>
          <p className="mt-2 text-sm text-stone-500">{scan.confidence}% sure · {formatDate(scan.createdAt)}</p>
        </div>
      </Link>
      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(scan)}
          className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-white/90 text-stone-700 shadow-soft backdrop-blur transition hover:bg-red-50 hover:text-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-600"
          aria-label={`Delete scan of ${scan.crop}`}
        >
          <Trash2 className="h-5 w-5" />
        </button>
      )}
    </article>
  );
}
