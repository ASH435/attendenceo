import React, { useRef, useState, useEffect } from 'react';
import { Camera, RefreshCw } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (blob: Blob) => void;
  className?: string;
}

const CameraCapture = ({ onCapture, className }: CameraCaptureProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      setError('Camera access denied. Please enable camera permissions.');
      console.error('Camera error:', err);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) {
            onCapture(blob);
          }
        }, 'image/jpeg', 0.8);
      }
    }
  };

  return (
    <div className={`relative flex flex-col items-center gap-4 ${className}`}>
      <div className="relative w-full aspect-square max-w-xs overflow-hidden rounded-2xl border-4 border-gray-800 bg-black">
        {error ? (
          <div className="flex flex-col items-center justify-center h-full p-4 text-center">
            <p className="text-red-400 text-sm mb-4">{error}</p>
            <button
              onClick={startCamera}
              className="px-4 py-2 bg-gray-800 rounded-lg text-sm flex items-center gap-2"
            >
              <RefreshCw size={16} /> Retry
            </button>
          </div>
        ) : (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover mirror"
          />
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      <button
        type="button"
        onClick={capturePhoto}
        disabled={!stream}
        className="w-16 h-16 rounded-full bg-accent flex items-center justify-center text-white shadow-lg active:scale-95 transition-transform disabled:opacity-50"
      >
        <Camera size={32} />
      </button>
    </div>
  );
};

export default CameraCapture;
