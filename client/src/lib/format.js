export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export const shortDay = (yyyyMmDd) => {
  const [y, m, d] = yyyyMmDd.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

export const STATUS_META = {
  healthy: { label: 'Healthy', tone: 'bg-green-100 text-green-800 ring-green-600/20', bar: 'bg-green-600' },
  diseased: { label: 'Disease found', tone: 'bg-red-100 text-red-800 ring-red-600/20', bar: 'bg-red-600' },
  uncertain: { label: 'Not sure', tone: 'bg-amber-100 text-amber-900 ring-amber-600/20', bar: 'bg-amber-500' },
};
