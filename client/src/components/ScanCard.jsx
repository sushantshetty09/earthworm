import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { StatusBadge } from './ui.jsx';
import { formatDate } from '../lib/format.js';

/** Small thumbnail URL from Cloudinary to save mobile data. */
export const thumb = (url, w = 480) => (url?.includes('/upload/') ? url.replace('/upload/', `/upload/c_fill,w_${w},h_${Math.round(w * 0.75)},q_auto,f_auto/`) : url);

export default function ScanCard({ scan, onDelete }) {
  return (
    <article className="group relative overflow-hidden rounded-lg border border-stone-200 bg-white transition-colors hover:border-stone-400">
      <Link to={`/scans/${scan.id}`} className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest-600">
        <div className="aspect-[4/3] overflow-hidden bg-stone-100">
          <img src={thumb(scan.imageUrl)} alt={`Photo of ${scan.crop}`} loading="lazy" width="480" height="360"
            className="h-full w-full object-cover" />
        </div>
        <div className="p-3 sm:p-4">
          <p className="truncate text-xs font-semibold uppercase tracking-wider text-earth-500 sm:text-sm">{scan.crop}</p>
          <h3 className="mt-0.5 truncate text-base font-semibold text-stone-900 sm:text-lg">{scan.diseaseName}</h3>
          <StatusBadge status={scan.status} className="mt-2 !px-2.5 !py-0.5 !text-xs" />
          <p className="mt-2 text-xs text-stone-500 sm:text-sm">{scan.confidence}% sure · {formatDate(scan.createdAt)}</p>
        </div>
      </Link>
      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(scan)}
          className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full bg-white/90 text-stone-700 shadow-sm transition hover:bg-red-50 hover:text-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-600"
          aria-label={`Delete scan of ${scan.crop}`}
        >
          <Trash2 className="h-5 w-5" />
        </button>
      )}
    </article>
  );
}
