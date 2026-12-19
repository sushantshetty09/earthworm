import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Eye, Flame, ScanSearch } from 'lucide-react';

const MODES = [
  { id: 'infected', label: 'Infected area', icon: ScanSearch },
  { id: 'heatmap', label: 'Heatmap', icon: Flame },
  { id: 'original', label: 'Original', icon: Eye },
];

/** Maps a normalised heat value (0..1) to an RGBA thermal color (blue -> cyan -> yellow -> red). */
function heatColor(t) {
  const v = Math.max(0, Math.min(1, t));
  if (v < 0.08) return [0, 0, 0, 0];

  const stops = [
    [0.08, 0, 90, 255, 0],
    [0.25, 0, 200, 255, 130],
    [0.48, 80, 240, 100, 165],
    [0.68, 255, 220, 0, 200],
    [0.85, 255, 110, 0, 225],
    [1.0, 210, 20, 20, 240],
  ];

  for (let i = 0; i < stops.length - 1; i += 1) {
    const a = stops[i];
    const b = stops[i + 1];
    if (v >= a[0] && v <= b[0]) {
      const f = (v - a[0]) / (b[0] - a[0]);
      return [
        Math.round(a[1] + (b[1] - a[1]) * f),
        Math.round(a[2] + (b[2] - a[2]) * f),
        Math.round(a[3] + (b[3] - a[3]) * f),
        Math.round(a[4] + (b[4] - a[4]) * f),
      ];
    }
  }
  return [210, 20, 20, 240];
}

/**
 * Generates a data URL for a smooth thermal heatmap overlay from infected region boxes.
 * Computing at a compact resolution keeps rendering instant even on low-end phones.
 */
function buildHeatmapDataUrl(regions, width = 320, height = 240) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(width, height);
  const data = img.data;

  const blobs = regions.map((r) => {
    const cx = ((r.x + r.width / 2) / 100) * width;
    const cy = ((r.y + r.height / 2) / 100) * height;
    const rx = Math.max(8, (r.width / 100) * width * 0.65);
    const ry = Math.max(8, (r.height / 100) * height * 0.65);
    const weight = Math.max(0.35, Math.min(1, (Number(r.intensity) || 70) / 100));
    return { cx, cy, rx, ry, weight };
  });

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let heat = 0;
      for (let i = 0; i < blobs.length; i += 1) {
        const b = blobs[i];
        const dx = (x - b.cx) / b.rx;
        const dy = (y - b.cy) / b.ry;
        const d2 = dx * dx + dy * dy;
        if (d2 < 4.5) {
          // Smooth Gaussian falloff with additive stacking where lesions overlap.
          heat += b.weight * Math.exp(-d2 * 1.15);
        }
      }
      if (heat > 0.08) {
        const [r, g, b, a] = heatColor(Math.min(1, heat));
        const idx = (y * width + x) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = a;
      }
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

function boxColor(intensity) {
  if (intensity >= 75) return 'border-red-500 bg-red-500/15';
  if (intensity >= 45) return 'border-amber-400 bg-amber-400/15';
  return 'border-yellow-300 bg-yellow-300/15';
}

function badgeColor(intensity) {
  if (intensity >= 75) return 'bg-red-600 text-white';
  if (intensity >= 45) return 'bg-amber-500 text-stone-950';
  return 'bg-yellow-400 text-stone-950';
}

/**
 * Interactive viewer showing the detected infected area and thermal heatmap
 * over the exact natural aspect ratio of a diseased plant, leaf, fruit, or vegetable photo.
 * Renders nothing if the image is not a plant/leaf or has no infected regions.
 */
export default function InfectionViewer({ scan }) {
  const [mode, setMode] = useState('infected');
  const [activeRegion, setActiveRegion] = useState(null);
  const [opacity, setOpacity] = useState(0.75);
  const [naturalSize, setNaturalSize] = useState({ width: 320, height: 240 });
  const [downloading, setDownloading] = useState(false);
  const imgRef = useRef(null);

  const validRegions = useMemo(() => {
    if (!scan || scan.isPlant !== true || scan.status !== 'diseased') return [];
    return (scan.infectedRegions || []).filter((r) => r && r.width > 0 && r.height > 0);
  }, [scan]);

  const heatmapUrl = useMemo(() => {
    if (!validRegions.length) return '';
    const maxDim = 320;
    const ratio = naturalSize.width / Math.max(1, naturalSize.height);
    const w = ratio >= 1 ? maxDim : Math.max(120, Math.round(maxDim * ratio));
    const h = ratio >= 1 ? Math.max(120, Math.round(maxDim / ratio)) : maxDim;
    return buildHeatmapDataUrl(validRegions, w, h);
  }, [validRegions, naturalSize.width, naturalSize.height]);

  useEffect(() => {
    setActiveRegion(null);
    setMode('infected');
  }, [scan?.id]);

  // Strict guard: never display infected area or heatmap for non-plant, healthy, or uncertain scans.
  if (!validRegions.length) return null;

  const downloadHeatmap = async () => {
    if (!heatmapUrl || downloading) return;
    setDownloading(true);
    try {
      const baseImg = new Image();
      baseImg.crossOrigin = 'anonymous';
      baseImg.src = scan.imageUrl;
      await new Promise((resolve, reject) => {
        baseImg.onload = resolve;
        baseImg.onerror = reject;
      });

      const heatImg = new Image();
      heatImg.src = heatmapUrl;
      await new Promise((resolve, reject) => {
        heatImg.onload = resolve;
        heatImg.onerror = reject;
      });

      const out = document.createElement('canvas');
      out.width = baseImg.naturalWidth || 800;
      out.height = baseImg.naturalHeight || 600;
      const ctx = out.getContext('2d');
      ctx.drawImage(baseImg, 0, 0, out.width, out.height);
      ctx.globalAlpha = opacity;
      ctx.drawImage(heatImg, 0, 0, out.width, out.height);

      const link = document.createElement('a');
      link.download = `${(scan.crop || 'plant').toLowerCase().replace(/\s+/g, '-')}-heatmap.png`;
      link.href = out.toDataURL('image/png');
      link.click();
    } catch {
      // Fallback: download the standalone heatmap overlay if CORS blocks canvas export.
      const link = document.createElement('a');
      link.download = `${(scan.crop || 'plant').toLowerCase().replace(/\s+/g, '-')}-heatmap.png`;
      link.href = heatmapUrl;
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Image view mode" className="grid grid-cols-3 gap-1 rounded-lg bg-stone-100 p-1">
        {MODES.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            onClick={() => setMode(id)}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-md px-2 text-xs font-semibold transition sm:text-sm ${
              mode === id ? 'bg-white text-forest-800 shadow-sm' : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>

      {/* Main image stage uses natural aspect ratio so 0-100% region coords align exactly. */}
      <div className="relative overflow-hidden rounded-lg bg-stone-900">
        <img
          ref={imgRef}
          src={scan.imageUrl}
          alt={`Scanned ${scan.crop}`}
          onLoad={(e) => {
            const { naturalWidth, naturalHeight } = e.currentTarget;
            if (naturalWidth && naturalHeight) {
              setNaturalSize({ width: naturalWidth, height: naturalHeight });
            }
          }}
          className="block h-auto w-full"
        />

        {mode === 'infected' && (
          <div className="pointer-events-none absolute inset-0" aria-label="Detected infected areas">
            {validRegions.map((region, idx) => {
              const isSelected = activeRegion === idx;
              return (
                <button
                  key={`${region.x}-${region.y}-${idx}`}
                  type="button"
                  onClick={() => setActiveRegion(isSelected ? null : idx)}
                  onMouseEnter={() => setActiveRegion(idx)}
                  onMouseLeave={() => setActiveRegion(null)}
                  aria-label={`Area ${idx + 1}: ${region.label || 'Infected area'}`}
                  style={{
                    left: `${region.x}%`,
                    top: `${region.y}%`,
                    width: `${region.width}%`,
                    height: `${region.height}%`,
                  }}
                  className={`pointer-events-auto absolute rounded-md border-2 transition ${boxColor(region.intensity)} ${
                    isSelected ? 'ring-2 ring-white ring-offset-1 ring-offset-transparent' : ''
                  }`}
                >
                  <span
                    className={`absolute -left-2 -top-2.5 grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold shadow ${badgeColor(
                      region.intensity,
                    )}`}
                  >
                    {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {mode === 'heatmap' && heatmapUrl && (
          <img
            src={heatmapUrl}
            alt={`Disease heatmap for ${scan.crop}`}
            className="pointer-events-none absolute inset-0 h-full w-full"
            style={{ opacity, mixBlendMode: 'normal' }}
          />
        )}

        {mode === 'infected' && activeRegion !== null && validRegions[activeRegion] && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 rounded-lg bg-stone-900/85 px-3 py-2 text-sm text-white backdrop-blur-sm">
            <span className="font-semibold">Area {activeRegion + 1}:</span>{' '}
            {validRegions[activeRegion].label || 'Infected spot'} ({validRegions[activeRegion].intensity}% severity)
          </div>
        )}
      </div>

      {/* Heatmap legend + controls */}
      {mode === 'heatmap' && (
        <div className="rounded-lg border border-stone-200 bg-white p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-stone-600">
              <span>Low</span>
              <span
                className="h-2.5 w-28 rounded-full"
                style={{ background: 'linear-gradient(90deg, #00c8ff 0%, #50f064 35%, #ffdc00 65%, #ff6e00 85%, #d21414 100%)' }}
                aria-hidden="true"
              />
              <span>High</span>
            </div>
            <button
              type="button"
              onClick={downloadHeatmap}
              disabled={downloading}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-stone-100 px-3 text-xs font-semibold text-stone-800 hover:bg-stone-200 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {downloading ? 'Saving…' : 'Save heatmap'}
            </button>
          </div>
          <label className="mt-3 flex items-center gap-3 text-xs text-stone-600">
            <span className="shrink-0">Heat opacity</span>
            <input
              type="range"
              min="0.25"
              max="0.95"
              step="0.05"
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="h-2 flex-1 cursor-pointer accent-forest-700"
            />
            <span className="w-9 text-right font-semibold tabular-nums text-stone-800">{Math.round(opacity * 100)}%</span>
          </label>
        </div>
      )}

      {/* Side-by-side quick preview so both Infected Area and Heatmap are visible immediately */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setMode('infected')}
          className={`overflow-hidden rounded-lg border text-left transition ${
            mode === 'infected' ? 'border-forest-600 ring-2 ring-forest-100' : 'border-stone-200 hover:border-stone-400'
          }`}
        >
          <div className="relative bg-stone-900">
            <img src={scan.imageUrl} alt={`Infected area preview for ${scan.crop}`} className="block h-auto w-full" />
            <div className="pointer-events-none absolute inset-0">
              {validRegions.map((r, i) => (
                <span
                  key={`thumb-${i}`}
                  style={{ left: `${r.x}%`, top: `${r.y}%`, width: `${r.width}%`, height: `${r.height}%` }}
                  className={`absolute rounded-sm border ${boxColor(r.intensity)}`}
                />
              ))}
            </div>
          </div>
          <div className="bg-white px-2.5 py-2">
            <p className="text-xs font-semibold text-stone-900">Infected area</p>
            <p className="text-[11px] text-stone-500">
              {scan.infectedAreaPercent > 0 ? `~${scan.infectedAreaPercent}% affected` : `${validRegions.length} spot${validRegions.length === 1 ? '' : 's'} marked`}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMode('heatmap')}
          className={`overflow-hidden rounded-lg border text-left transition ${
            mode === 'heatmap' ? 'border-forest-600 ring-2 ring-forest-100' : 'border-stone-200 hover:border-stone-400'
          }`}
        >
          <div className="relative bg-stone-900">
            <img src={scan.imageUrl} alt={`Heatmap preview for ${scan.crop}`} className="block h-auto w-full" />
            {heatmapUrl && (
              <img
                src={heatmapUrl}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-80"
              />
            )}
          </div>
          <div className="bg-white px-2.5 py-2">
            <p className="text-xs font-semibold text-stone-900">Heatmap view</p>
            <p className="text-[11px] text-stone-500">Red = stronger infection</p>
          </div>
        </button>
      </div>

      {/* Affected area summary list */}
      <div className="rounded-lg border border-stone-200 bg-white p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-semibold text-stone-900">Affected spots ({validRegions.length})</p>
          {scan.infectedAreaPercent > 0 && (
            <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 ring-1 ring-inset ring-red-200">
              ~{scan.infectedAreaPercent}% of leaf
            </span>
          )}
        </div>
        <ul className="mt-2.5 space-y-1.5">
          {validRegions.map((r, i) => (
            <li key={`legend-${i}`}>
              <button
                type="button"
                onClick={() => {
                  setMode('infected');
                  setActiveRegion(i);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs transition ${
                  activeRegion === i ? 'bg-stone-100' : 'hover:bg-stone-50'
                }`}
              >
                <span className="flex items-center gap-2 text-stone-700">
                  <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${badgeColor(r.intensity)}`}>
                    {i + 1}
                  </span>
                  <span>{r.label || 'Infected area'}</span>
                </span>
                <span className="font-semibold tabular-nums text-stone-800">{r.intensity}%</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
