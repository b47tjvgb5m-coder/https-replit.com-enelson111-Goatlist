import { useRef, useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Video, VideoOff, Mic, MicOff, RotateCcw, Circle,
  Square, FlipHorizontal, Play, Trash2, Radio, Users, Eye
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type CaptureMode = "record" | "live";
type RecordState = "idle" | "previewing" | "recording" | "recorded";
type LiveState = "idle" | "live" | "ended";

interface VideoCaptureProps {
  mode: CaptureMode;
  onCapture?: (blobUrl: string, blob: Blob) => void;
  onLiveStateChange?: (state: LiveState) => void;
  streamTitle?: string;
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function VideoCapture({ mode, onCapture, onLiveStateChange, streamTitle }: VideoCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const previewRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [recordState, setRecordState] = useState<RecordState>("idle");
  const [liveState, setLiveState] = useState<LiveState>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewerCount, setViewerCount] = useState(0);
  const [permissionDenied, setPermissionDenied] = useState(false);

  const MAX_RECORD_SECONDS = 60;

  const startCamera = useCallback(async (facing: "user" | "environment" = facingMode) => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: micOn,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setError(null);
      setPermissionDenied(false);
    } catch (err: any) {
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setPermissionDenied(true);
        setError("Camera access denied. Please allow camera permissions.");
      } else {
        setError("Unable to access camera. Check that no other app is using it.");
      }
    }
  }, [facingMode, micOn]);

  useEffect(() => {
    if (recordState === "previewing" || recordState === "recording" ||
        (mode === "live" && liveState !== "ended")) {
      startCamera(facingMode);
    }
    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop());
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleStartPreview = async () => {
    await startCamera(facingMode);
    setRecordState("previewing");
  };

  const handleFlipCamera = async () => {
    const next = facingMode === "user" ? "environment" : "user";
    setFacingMode(next);
    await startCamera(next);
  };

  const toggleMic = () => {
    const audioTracks = streamRef.current?.getAudioTracks();
    if (audioTracks) {
      audioTracks.forEach(t => { t.enabled = micOn ? false : true; });
    }
    setMicOn(m => !m);
  };

  const toggleCam = () => {
    const videoTracks = streamRef.current?.getVideoTracks();
    if (videoTracks) {
      videoTracks.forEach(t => { t.enabled = camOn ? false : true; });
    }
    setCamOn(c => !c);
  };

  const handleStartRecord = () => {
    if (!streamRef.current) return;
    chunksRef.current = [];
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : MediaRecorder.isTypeSupported("video/webm")
      ? "video/webm"
      : "video/mp4";
    const recorder = new MediaRecorder(streamRef.current, { mimeType });
    recorderRef.current = recorder;
    recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: mimeType });
      const url = URL.createObjectURL(blob);
      setRecordedUrl(url);
      setRecordedBlob(blob);
      if (previewRef.current) previewRef.current.src = url;
      setRecordState("recorded");
      streamRef.current?.getTracks().forEach(t => t.stop());
      onCapture?.(url, blob);
    };
    recorder.start(100);
    setRecordState("recording");
    setElapsed(0);
    timerRef.current = setInterval(() => {
      setElapsed(prev => {
        if (prev + 1 >= MAX_RECORD_SECONDS) {
          handleStopRecord();
          return MAX_RECORD_SECONDS;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const handleStopRecord = () => {
    recorderRef.current?.stop();
    if (timerRef.current) clearInterval(timerRef.current);
  };

  const handleRetake = async () => {
    if (recordedUrl) URL.revokeObjectURL(recordedUrl);
    setRecordedUrl(null);
    setRecordedBlob(null);
    setElapsed(0);
    setRecordState("previewing");
    await startCamera(facingMode);
  };

  // Livestream simulation
  const handleGoLive = async () => {
    await startCamera(facingMode);
    setLiveState("live");
    onLiveStateChange?.("live");
    setElapsed(0);
    setViewerCount(1);
    timerRef.current = setInterval(() => {
      setElapsed(prev => prev + 1);
      setViewerCount(prev => prev + Math.floor(Math.random() * 3));
    }, 1000);
  };

  const handleEndStream = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
    setLiveState("ended");
    onLiveStateChange?.("ended");
  };

  // ── LIVESTREAM MODE ──────────────────────────────────────────────
  if (mode === "live") {
    return (
      <div className="space-y-3">
        {liveState === "idle" && (
          <div className="flex flex-col items-center justify-center gap-4 bg-black rounded-xl p-8 text-white">
            <div className="w-16 h-16 rounded-full bg-red-500/20 border-2 border-red-500 flex items-center justify-center animate-pulse">
              <Radio className="w-7 h-7 text-red-400" />
            </div>
            <div className="text-center">
              <p className="font-bold text-lg">Ready to go live?</p>
              {streamTitle && <p className="text-sm text-white/60 mt-1">"{streamTitle}"</p>}
              <p className="text-xs text-white/50 mt-2">Your camera and mic will activate when you start.</p>
            </div>
            {error && <p className="text-red-400 text-xs text-center">{error}</p>}
            <Button
              onClick={handleGoLive}
              className="bg-red-500 hover:bg-red-600 text-white gap-2 px-8 rounded-full"
              data-testid="button-go-live"
            >
              <Radio className="w-4 h-4" /> Go Live
            </Button>
          </div>
        )}

        {liveState === "live" && (
          <div className="relative rounded-xl overflow-hidden bg-black">
            <video ref={videoRef} autoPlay muted playsInline className="w-full aspect-video object-cover" />
            {/* Live overlay */}
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <span className="flex items-center gap-1.5 bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full animate-pulse">
                <span className="w-1.5 h-1.5 bg-white rounded-full" /> LIVE
              </span>
              <span className="flex items-center gap-1 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
                <Eye className="w-3 h-3" /> {viewerCount.toLocaleString()}
              </span>
            </div>
            <div className="absolute top-3 right-3 bg-black/60 text-white text-xs font-mono px-2 py-1 rounded-full">
              {formatTime(elapsed)}
            </div>
            {/* Controls */}
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-3">
              <button
                onClick={toggleMic}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${micOn ? "bg-white/20 text-white" : "bg-red-600 text-white"}`}
              >
                {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>
              <button
                onClick={toggleCam}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${camOn ? "bg-white/20 text-white" : "bg-red-600 text-white"}`}
              >
                {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
              </button>
              <button
                onClick={handleFlipCamera}
                className="w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center"
              >
                <FlipHorizontal className="w-4 h-4" />
              </button>
              <button
                onClick={handleEndStream}
                className="px-4 h-10 rounded-full bg-red-600 text-white text-xs font-bold flex items-center gap-1.5"
                data-testid="button-end-stream"
              >
                <Square className="w-3.5 h-3.5 fill-white" /> End Stream
              </button>
            </div>
          </div>
        )}

        {liveState === "ended" && (
          <div className="flex flex-col items-center gap-3 bg-secondary/50 rounded-xl p-6">
            <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Radio className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div className="text-center">
              <p className="font-bold">Stream Ended</p>
              <p className="text-sm text-muted-foreground">Duration: {formatTime(elapsed)} · Peak viewers: {viewerCount}</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── RECORD MODE ──────────────────────────────────────────────────
  return (
    <div className="space-y-3">
      {/* Idle — prompt to open camera */}
      {recordState === "idle" && (
        <div
          className="flex flex-col items-center justify-center gap-3 bg-secondary/30 border-2 border-dashed border-border rounded-xl p-8 cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all group"
          onClick={handleStartPreview}
          data-testid="button-open-camera"
        >
          <div className="w-14 h-14 rounded-full bg-pink-100 dark:bg-pink-900/20 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Video className="w-6 h-6 text-pink-600 dark:text-pink-400" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-sm">Tap to open camera</p>
            <p className="text-xs text-muted-foreground mt-0.5">Record up to 60 seconds</p>
          </div>
          {error && <p className="text-red-500 text-xs text-center">{error}</p>}
        </div>
      )}

      {/* Camera preview / recording */}
      {(recordState === "previewing" || recordState === "recording") && (
        <div className="relative rounded-xl overflow-hidden bg-black">
          <video ref={videoRef} autoPlay muted playsInline className="w-full aspect-video object-cover" />

          {/* Recording badge + timer */}
          {recordState === "recording" && (
            <div className="absolute top-3 left-3 flex items-center gap-2">
              <span className="flex items-center gap-1.5 bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full animate-pulse">
                <span className="w-1.5 h-1.5 bg-white rounded-full" /> REC
              </span>
              <span className="bg-black/60 text-white text-xs font-mono px-2 py-1 rounded-full">
                {formatTime(elapsed)} / {formatTime(MAX_RECORD_SECONDS)}
              </span>
            </div>
          )}

          {/* Progress bar */}
          {recordState === "recording" && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
              <motion.div
                className="h-full bg-red-500"
                initial={{ width: "0%" }}
                animate={{ width: `${(elapsed / MAX_RECORD_SECONDS) * 100}%` }}
                transition={{ duration: 0.5, ease: "linear" }}
              />
            </div>
          )}

          {/* Controls */}
          <div className="absolute bottom-4 left-0 right-0 flex justify-center items-center gap-4">
            <button
              onClick={toggleMic}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${micOn ? "bg-white/20 text-white" : "bg-red-600 text-white"}`}
            >
              {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
            </button>

            {recordState === "previewing" ? (
              <button
                onClick={handleStartRecord}
                data-testid="button-start-record"
                className="w-16 h-16 rounded-full bg-red-500 border-4 border-white flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors"
              >
                <Circle className="w-6 h-6 fill-white text-white" />
              </button>
            ) : (
              <button
                onClick={handleStopRecord}
                data-testid="button-stop-record"
                className="w-16 h-16 rounded-full bg-red-500 border-4 border-white flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors"
              >
                <Square className="w-5 h-5 fill-white text-white" />
              </button>
            )}

            <button
              onClick={handleFlipCamera}
              className="w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center"
              data-testid="button-flip-camera"
            >
              <FlipHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Recorded preview */}
      {recordState === "recorded" && recordedUrl && (
        <div className="space-y-2">
          <div className="relative rounded-xl overflow-hidden bg-black">
            <video
              ref={previewRef}
              src={recordedUrl}
              controls
              playsInline
              className="w-full aspect-video object-cover"
            />
            <div className="absolute top-3 left-3">
              <span className="bg-green-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                ✓ Recorded
              </span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleRetake} className="gap-1.5" data-testid="button-retake">
              <RotateCcw className="w-3.5 h-3.5" /> Retake
            </Button>
            <Button variant="outline" size="sm" onClick={() => { setRecordedUrl(null); setRecordedBlob(null); setRecordState("idle"); }} className="gap-1.5 text-destructive hover:text-destructive">
              <Trash2 className="w-3.5 h-3.5" /> Discard
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
