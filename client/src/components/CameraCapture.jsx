import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, RefreshCw } from 'lucide-react';
import { Button } from './ui.jsx';

const cameraError = (err) => {
  if (!window.isSecureContext) return 'The camera only works on a secure (https) website.';
  if (err?.name === 'NotAllowedError') return 'Camera permission was denied. Allow camera access in your browser settings, or use Upload instead.';
  if (err?.name === 'NotFoundError' || err?.name === 'OverconstrainedError') return 'No camera was found on this device. Please use Upload instead.';
  if (err?.name === 'NotReadableError') return 'The camera is being used by another app. Close it and try again.';
  return 'Could not start the camera. Please try again or use Upload.';
};

/** Live camera preview with a capture button. Prefers the rear camera on phones. */
export default function CameraCapture({ onCapture }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [status, setStatus] = useState('starting'); // starting | ready | error
  const [error, setError] = useState('');

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const start = useCallback(async () => {
    stop();
    setStatus('starting');
    setError('');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('unsupported');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } },
        audio: false,
      });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      setStatus('ready');
    } catch (err) {
      setError(cameraError(err));
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    start();
    return stop;
  }, [start]);

  const capture = () => {
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      stop();
      onCapture(new File([blob], `camera-${Date.now()}.jpg`, { type: 'image/jpeg' }));
    }, 'image/jpeg', 0.9);
  };

  if (status === 'error') {
    return (
      <div className="flex flex-col items-center rounded-lg bg-stone-100 px-6 py-12 text-center" role="alert">
        <CameraOff className="h-10 w-10 text-stone-500" aria-hidden="true" />
        <p className="mt-4 max-w-sm font-medium text-stone-800">{error}</p>
        <Button variant="secondary" className="mt-5" onClick={start}><RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again</Button>
      </div>
    );
  }

  return (
    <div>
      <div className="relative overflow-hidden rounded-lg bg-stone-900">
        <video ref={videoRef} playsInline muted className="aspect-[4/3] w-full object-cover" aria-label="Camera preview" />
        {status === 'starting' && <p className="absolute inset-0 grid place-items-center text-white/80">Starting camera…</p>}
        <div className="pointer-events-none absolute inset-8 rounded-lg border-2 border-dashed border-white/60" aria-hidden="true" />
      </div>
      <p className="mt-3 text-center text-sm text-stone-600">Fill the frame with a plant, leaf, fruit, or vegetable.</p>
      <Button className="mt-4 w-full text-lg" onClick={capture} disabled={status !== 'ready'}>
        <Camera className="h-5 w-5" aria-hidden="true" /> Take photo
      </Button>
    </div>
  );
}
