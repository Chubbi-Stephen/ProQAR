import { useEffect, useRef, useState } from 'react';
import { X, RefreshCw, Check } from 'lucide-react';
import { useIssueStore } from '../stores/issueStore';
import { compressImage } from '../utils/imageCompression';

export function CameraScreen({ onCapture, onCancel }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const [error, setError] = useState(null);
  const [frozen, setFrozen] = useState(false);
  const [capturedSrc, setCapturedSrc] = useState(null);
  const setCapturedImage = useIssueStore((s) => s.setCapturedImage);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (err) {
      setError('Camera access is required. Please allow camera permission and try again.');
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
  };

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setCapturedSrc(dataUrl);
    setFrozen(true);
  };

  const handleRetake = () => {
    setFrozen(false);
    setCapturedSrc(null);
  };

  const handleUsePhoto = async () => {
    try {
      const compressed = await compressImage(capturedSrc, 800, 0.8);
      setCapturedImage(compressed);
      stopCamera();
      onCapture(compressed);
    } catch {
      setError('Failed to process image. Please try again.');
    }
  };

  if (error) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center p-8 text-center z-50">
        <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mb-4">
          <X size={28} className="text-white/70" />
        </div>
        <p className="text-white text-base mb-2 font-medium">Camera Unavailable</p>
        <p className="text-white/60 text-sm mb-8 leading-relaxed max-w-xs">{error}</p>
        <div className="flex flex-col gap-3 w-full max-w-xs">
          <label className="w-full px-6 py-3 rounded-xl bg-[#1A56DB] text-white font-semibold text-center cursor-pointer hover:bg-[#1648C0] transition-colors">
            Upload from Gallery
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = async (ev) => {
                  const dataUrl = ev.target.result;
                  const compressed = await compressImage(dataUrl, 800, 0.8);
                  setCapturedImage(compressed);
                  onCapture(compressed);
                };
                reader.readAsDataURL(file);
              }}
            />
          </label>
          <button
            onClick={onCancel}
            className="w-full px-6 py-3 rounded-xl bg-white/10 text-white font-medium hover:bg-white/20 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      {/* Cancel Button */}
      <button
        onClick={() => { stopCamera(); onCancel(); }}
        className="absolute top-4 left-4 z-10 w-11 h-11 rounded-full bg-black/40 flex items-center justify-center text-white backdrop-blur-sm"
        aria-label="Cancel"
      >
        <X size={22} />
      </button>

      {/* Viewfinder / Frozen frame */}
      <div className="flex-1 relative overflow-hidden">
        <video
          ref={videoRef}
          className={`absolute inset-0 w-full h-full object-cover ${frozen ? 'hidden' : 'block'}`}
          playsInline
          muted
          autoPlay
        />
        {frozen && capturedSrc && (
          <img
            src={capturedSrc}
            alt="Captured"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        {/* Viewfinder corners */}
        {!frozen && (
          <>
            <div className="absolute top-8 left-8 w-8 h-8 border-t-2 border-l-2 border-white/60 rounded-tl" />
            <div className="absolute top-8 right-8 w-8 h-8 border-t-2 border-r-2 border-white/60 rounded-tr" />
            <div className="absolute bottom-32 left-8 w-8 h-8 border-b-2 border-l-2 border-white/60 rounded-bl" />
            <div className="absolute bottom-32 right-8 w-8 h-8 border-b-2 border-r-2 border-white/60 rounded-br" />
          </>
        )}
      </div>

      {/* Hidden canvas */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Bottom Controls */}
      <div className="pb-10 pt-4 px-8 bg-black flex flex-col items-center gap-6">
        {!frozen ? (
          <div className="flex items-center justify-center w-full relative">
            {/* Gallery Fallback */}
            <label className="absolute left-0 cursor-pointer flex flex-col items-center gap-1.5 text-white/60 hover:text-white transition-colors">
              <div className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center">
                <RefreshCw size={20} className="rotate-45" />
              </div>
              <span className="text-[10px] uppercase tracking-wider font-bold">Gallery</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = async (ev) => {
                    const dataUrl = ev.target.result;
                    setCapturedSrc(dataUrl);
                    setFrozen(true);
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>

            <button
              onClick={handleCapture}
              className="w-20 h-20 rounded-full bg-white border-4 border-white/30 shadow-lg active:scale-95 transition-transform duration-100"
              aria-label="Capture photo"
            />
          </div>
        ) : (
          <div className="flex items-center justify-center gap-12">
            <button
              onClick={handleRetake}
              className="flex flex-col items-center gap-2 text-white/80 hover:text-white"
            >
              <div className="w-14 h-14 rounded-full bg-white/15 flex items-center justify-center">
                <RefreshCw size={22} />
              </div>
              <span className="text-xs font-medium">Retake</span>
            </button>
            <button
              onClick={handleUsePhoto}
              className="flex flex-col items-center gap-2 text-white"
            >
              <div className="w-14 h-14 rounded-full bg-[#1A56DB] flex items-center justify-center shadow-lg shadow-blue-900/20">
                <Check size={22} />
              </div>
              <span className="text-xs font-semibold">Use Photo</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
