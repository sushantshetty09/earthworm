import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, ImagePlus, RotateCcw, ScanLine, Upload, Lightbulb } from 'lucide-react';
import CameraCapture from '../components/CameraCapture.jsx';
import { Button, Card, PageTitle } from '../components/ui.jsx';
import { api, errorMessage } from '../api/client.js';
import { ACCEPTED_TYPES, compressImage, validateImage } from '../lib/image.js';

const TABS = [
  { id: 'upload', label: 'Upload', icon: Upload },
  { id: 'camera', label: 'Camera', icon: Camera },
];

const TIPS = ['Use daylight, avoid dark shade', 'Get close to one leaf or fruit', 'Keep the phone steady so it is sharp', 'A plain background works best'];

function DropZone({ onFile }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFile(file);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={`flex flex-col items-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition ${dragging ? 'border-forest-500 bg-forest-50' : 'border-stone-300 bg-cream'}`}
    >
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-forest-100 text-forest-700"><ImagePlus className="h-8 w-8" aria-hidden="true" /></span>
      <p className="mt-4 font-display text-lg font-semibold text-stone-900">Drag a photo here</p>
      <p className="mt-1 text-stone-600">or</p>
      <Button className="mt-3" onClick={() => inputRef.current?.click()}>Choose photo</Button>
      <p className="mt-4 text-sm text-stone-500">JPG, PNG or WEBP</p>
      <input ref={inputRef} type="file" accept={ACCEPTED_TYPES.join(',')} className="sr-only" aria-label="Choose photo"
        onChange={(e) => { if (e.target.files?.[0]) onFile(e.target.files[0]); e.target.value = ''; }} />
    </div>
  );
}

function Analyzing({ preview, progress }) {
  const uploading = progress < 100;
  return (
    <div className="text-center" role="status" aria-live="polite">
      <div className="relative mx-auto max-w-sm overflow-hidden rounded-2xl">
        <img src={preview} alt="Your photo being analysed" className="aspect-[4/3] w-full object-cover" />
        <div className="absolute inset-0 bg-forest-900/30" />
        <div className="absolute inset-x-0 top-0 h-1 animate-scan bg-forest-400 shadow-[0_0_20px_6px_rgba(74,222,128,0.7)]" style={{ '--scan-distance': '280px' }} />
      </div>
      <p className="mt-6 font-display text-xl font-semibold text-stone-900">{uploading ? 'Uploading photo…' : 'Checking your plant…'}</p>
      <p className="mt-1 text-stone-600">{uploading ? `${progress}%` : 'This usually takes 5 to 20 seconds.'}</p>
      <div className="mx-auto mt-4 h-2 max-w-xs overflow-hidden rounded-full bg-stone-200">
        <div className={`h-full rounded-full bg-forest-600 transition-all ${uploading ? '' : 'w-1/3 animate-pulse'}`}
          style={uploading ? { width: `${progress}%` } : { width: '100%' }} />
      </div>
    </div>
  );
}

export default function NewScan() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('upload');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(null);

  const choose = async (picked) => {
    setError('');
    const problem = validateImage(picked);
    if (problem) return setError(problem);
    try {
      const ready = await compressImage(picked);
      if (preview) URL.revokeObjectURL(preview);
      setFile(ready);
      setPreview(URL.createObjectURL(ready));
    } catch (err) {
      setError(err.message);
    }
  };

  const reset = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview('');
    setError('');
  };

  const analyse = async () => {
    setError('');
    setProgress(0);
    const body = new FormData();
    body.append('image', file);
    try {
      const res = await api.post('/scans', body, {
        onUploadProgress: (e) => setProgress(e.total ? Math.round((e.loaded / e.total) * 100) : 100),
      });
      const { scan } = res.data.data;
      navigate(`/scans/${scan.id}`, { state: { scan } });
    } catch (err) {
      setError(errorMessage(err));
      setProgress(null);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle title="New scan" subtitle="Take or upload a clear photo of a leaf or fruit." />
      <Card className="p-4 sm:p-6">
        {progress !== null ? (
          <Analyzing preview={preview} progress={progress} />
        ) : file ? (
          <div>
            <img src={preview} alt="Selected plant" className="max-h-[60vh] w-full rounded-2xl bg-stone-100 object-contain" />
            {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 font-medium text-red-800 ring-1 ring-red-200">{error}</p>}
            <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_2fr]">
              <Button variant="secondary" onClick={reset}><RotateCcw className="h-5 w-5" aria-hidden="true" /> {tab === 'camera' ? 'Retake' : 'Change photo'}</Button>
              <Button onClick={analyse} className="text-lg"><ScanLine className="h-5 w-5" aria-hidden="true" /> Check my plant</Button>
            </div>
          </div>
        ) : (
          <>
            <div role="tablist" aria-label="Photo source" className="mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-stone-100 p-1">
              {TABS.map(({ id, label, icon: Icon }) => (
                <button key={id} role="tab" type="button" aria-selected={tab === id} aria-controls={`panel-${id}`} id={`tab-${id}`}
                  onClick={() => { setTab(id); setError(''); }}
                  className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest-600 ${tab === id ? 'bg-white text-forest-800 shadow-soft' : 'text-stone-600 hover:text-stone-900'}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" /> {label}
                </button>
              ))}
            </div>
            {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 font-medium text-red-800 ring-1 ring-red-200">{error}</p>}
            <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
              {tab === 'upload' ? <DropZone onFile={choose} /> : <CameraCapture onCapture={choose} />}
            </div>
          </>
        )}
      </Card>

      <div className="mt-6 rounded-2xl bg-earth-50 p-5 ring-1 ring-earth-200/60">
        <p className="flex items-center gap-2 font-semibold text-earth-700"><Lightbulb className="h-5 w-5" aria-hidden="true" /> Tips for a good photo</p>
        <ul className="mt-3 grid gap-2 text-stone-700 sm:grid-cols-2">
          {TIPS.map((t) => <li key={t} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-earth-500" />{t}</li>)}
        </ul>
      </div>
    </div>
  );
}
