"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import FrameSelector, { FRAMES, type FrameId } from "./FrameSelector";
import FilterSelector, { FILTERS, type FilterId } from "./FilterSelector";
import PhotoStrip from "./PhotoStrip";

type Phase =
  | "idle"       // initial — camera not started
  | "preview"    // camera on, ready to shoot
  | "countdown"  // counting down before each shot
  | "capturing"  // flash moment
  | "result";    // showing strip

const TOTAL_PHOTOS = 4;
const COUNTDOWN_SEC = 3;

export default function CameraBooth() {
  const videoRef    = useRef<HTMLVideoElement>(null);
  const streamRef   = useRef<MediaStream | null>(null);

  const [phase, setPhase]           = useState<Phase>("idle");
  const [frameId, setFrameId]       = useState<FrameId>("pink");
  const [filterId, setFilterId]     = useState<FilterId>("normal");
  const [photos, setPhotos]         = useState<string[]>([]);
  const [countdown, setCountdown]   = useState(0);
  const [shotIndex, setShotIndex]   = useState(0);   // current photo number (1-based display)
  const [showFlash, setShowFlash]   = useState(false);
  const [camError, setCamError]     = useState<string | null>(null);

  const filter = FILTERS.find((f) => f.id === filterId)!;

  // ── Stop camera stream ──────────────────────────────────────────
  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  // ── Start kamera ────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    setCamError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false,
      });
      streamRef.current = stream;
      // Set phase dulu agar video element muncul di DOM
      setPhotos([]);
      setShotIndex(0);
      setPhase("preview");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("Permission") || msg.includes("NotAllowed")) {
        setCamError("Izin kamera ditolak. Silakan izinkan akses kamera di browser kamu.");
      } else if (msg.includes("NotFound") || msg.includes("Devices")) {
        setCamError("Kamera tidak ditemukan. Pastikan perangkat kamu memiliki kamera.");
      } else {
        setCamError("Gagal membuka kamera: " + msg);
      }
    }
  }, []);

  // ── Derived UI states ────────────────────────────────────────────
  const isActive  = phase === "preview" || phase === "countdown" || phase === "capturing";
  const canShoot  = phase === "preview";

  // ── Effect untuk menempelkan stream ke video saat element muncul ──
  useEffect(() => {
    if (isActive && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [isActive]);

  // ── Capture one frame from video → base64 ────────────────────────
  const captureFrame = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) {
      console.error("Video not ready for capture");
      return null;
    }

    const canvas = document.createElement("canvas");
    // Gunakan videoWidth asli, atau fallback ke 1280x720 jika nol
    const w = video.videoWidth || 1280;
    const h = video.videoHeight || 720;
    
    canvas.width = w;
    canvas.height = h;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Reset filter untuk capture bersih jika perlu, atau terapkan filter pilihan
    ctx.filter = filter.css !== "none" ? filter.css : "none";

    // Mirroring (opsional: jika ingin hasil capture sama dengan preview)
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    
    // Validasi sederhana: jika dataUrl terlalu pendek, kemungkinan besar hitam/gagal
    if (dataUrl.length < 1000) {
      console.warn("Captured image might be empty/black");
    }
    
    return dataUrl;
  }, [filter.css]);

  // ── Run the full photobooth sequence ─────────────────────────────
  const startSequence = useCallback(() => {
    let capturedPhotos: string[] = [];
    let shot = 0;

    const runShot = () => {
      if (shot >= TOTAL_PHOTOS) {
        setPhase("result");
        stopCamera();
        return;
      }
      setShotIndex(shot + 1);
      setPhase("countdown");

      let remaining = COUNTDOWN_SEC;
      setCountdown(remaining);

      const tick = setInterval(() => {
        remaining--;
        setCountdown(remaining);
        if (remaining <= 0) {
          clearInterval(tick);
          
          // Flash!
          setShowFlash(true);
          setPhase("capturing");

          // Tunggu sedikit lebih lama (400ms) agar UI update dan video frame stabil
          setTimeout(() => {
            const dataUrl = captureFrame();
            if (dataUrl) {
              capturedPhotos = [...capturedPhotos, dataUrl];
              setPhotos([...capturedPhotos]);
            }
            setShowFlash(false);
            shot++;
            
            // Jeda antar foto
            setTimeout(runShot, 1000);
          }, 400);
        }
      }, 1000);
    };

    runShot();
  }, [captureFrame, stopCamera]);

  // ── Download strip ───────────────────────────────────────────────
  const handleDownload = useCallback((canvas: HTMLCanvasElement) => {
    const link = document.createElement("a");
    link.download = `snapbooth-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }, []);

  // ── Retake ───────────────────────────────────────────────────────
  const handleRetake = useCallback(() => {
    setPhotos([]);
    setShotIndex(0);
    setPhase("idle");
  }, []);

  // ── Cleanup on unmount ───────────────────────────────────────────
  useEffect(() => () => stopCamera(), [stopCamera]);


  return (
    <div className="mx-auto max-w-2xl">
      {/* ── Settings row (frame + filter) ── */}
      {phase !== "result" && (
        <div className="glass rounded-3xl p-5 shadow-lg mb-5 animate-fade-in-up delay-300 space-y-4">
          <FrameSelector selected={frameId} onChange={setFrameId} />
          <FilterSelector selected={filterId} onChange={setFilterId} />
        </div>
      )}

      {/* ── Camera / Result area ── */}
      <div className="glass rounded-3xl shadow-xl overflow-hidden animate-fade-in-up delay-400">

        {/* ─ Error banner ─ */}
        {camError && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-2xl m-4 p-4 text-sm text-red-700">
            <span className="text-xl">😢</span>
            <div>
              <p className="font-semibold mb-1">Oops! Kamera gagal dibuka</p>
              <p>{camError}</p>
            </div>
          </div>
        )}

        {/* ─ Camera preview ─ */}
        {isActive && (
          <div className="relative bg-neutral-900 aspect-[4/3] flex items-center justify-center overflow-hidden">
            {/* Video */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              onLoadedData={() => console.log("Video data loaded")}
              className="w-full h-full object-cover"
              style={{ filter: filter.css !== "none" ? filter.css : undefined }}
            />

            {/* Flash overlay */}
            {showFlash && (
              <div className="animate-flash absolute inset-0 bg-white z-20 pointer-events-none" />
            )}

            {/* Countdown overlay */}
            {phase === "countdown" && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/40">
                <span
                  key={countdown}
                  className="animate-countdown text-white font-extrabold drop-shadow-lg"
                  style={{ fontSize: "7rem", lineHeight: 1 }}
                >
                  {countdown}
                </span>
                <p className="text-white/80 text-lg font-medium mt-2">
                  Foto {shotIndex} / {TOTAL_PHOTOS}
                </p>
              </div>
            )}

            {/* Shot progress dots */}
            <div className="absolute top-3 left-0 right-0 flex justify-center gap-2 z-10">
              {Array.from({ length: TOTAL_PHOTOS }).map((_, i) => (
                <span
                  key={i}
                  className={`h-2.5 w-2.5 rounded-full border-2 border-white transition-all duration-300
                    ${i < photos.length ? "bg-pink-400 scale-110" : "bg-white/40"}`}
                />
              ))}
            </div>

            {/* Filter label badge */}
            {filter.id !== "normal" && (
              <div className="absolute bottom-3 right-3 z-10 rounded-full bg-black/50 px-3 py-1 text-xs text-white font-medium">
                {filter.emoji} {filter.label}
              </div>
            )}
          </div>
        )}

        {/* ─ Idle state ─ */}
        {phase === "idle" && !camError && (
          <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
            <div className="animate-float text-7xl mb-4">📸</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Siap untuk berfoto?
            </h2>
            <p className="text-gray-500 text-sm mb-6 max-w-xs">
              Pastikan kamu berada di tempat yang terang. Kamera akan mengambil{" "}
              <strong>{TOTAL_PHOTOS} foto</strong> secara otomatis.
            </p>
          </div>
        )}

        {/* ─ Result ─ */}
        {phase === "result" && photos.length > 0 && (
          <div className="p-6">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 rounded-2xl bg-green-50 border border-green-200 px-5 py-2.5 shadow-sm animate-bounce">
                <span className="text-xl">🎉</span>
                <span className="text-sm font-bold text-green-800 tracking-tight">
                  Foto strip kamu berhasil dibuat!
                </span>
              </div>
            </div>
            <PhotoStrip
              photos={photos}
              frameId={frameId}
              filterId={filterId}
              onDownload={handleDownload}
              onRetake={handleRetake}
            />
          </div>
        )}

        {/* ─ Thumbnail row (while shooting) ─ */}
        {isActive && photos.length > 0 && (
          <div className="flex gap-2 p-3 bg-black/80 overflow-x-auto">
            {photos.map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                src={p}
                alt={`Foto ${i + 1}`}
                className="h-14 w-20 object-cover rounded-lg border-2 border-pink-400 flex-shrink-0 animate-scale-in"
              />
            ))}
          </div>
        )}

        {/* ─ Action buttons ─ */}
        <div className="p-4 flex flex-wrap gap-3 justify-center bg-white/50 border-t border-white/60">
          {phase === "idle" && (
            <button
              onClick={startCamera}
              className="btn-shimmer flex items-center gap-2 rounded-2xl px-8 py-3.5 text-white font-bold text-base shadow-lg hover:shadow-xl transition-shadow active:scale-95"
            >
              📷 Mulai Foto
            </button>
          )}

          {canShoot && (
            <button
              onClick={startSequence}
              className="btn-shimmer flex items-center gap-2 rounded-2xl px-8 py-3.5 text-white font-bold text-base shadow-lg hover:shadow-xl transition-shadow active:scale-95"
            >
              🚀 Ambil {TOTAL_PHOTOS} Foto
            </button>
          )}

          {canShoot && (
            <button
              onClick={() => { stopCamera(); setPhase("idle"); }}
              className="rounded-2xl border-2 border-gray-200 bg-white px-5 py-3.5 text-gray-600 font-semibold text-sm hover:bg-gray-50 transition-colors"
            >
              ✕ Batal
            </button>
          )}
        </div>
      </div>

      {/* ── Note about HTTPS ── */}
      {phase === "idle" && (
        <p className="mt-3 text-center text-xs text-gray-400 animate-fade-in delay-500">
          💡 Tips: Gunakan <strong>Mode Portrait</strong> (HP berdiri) untuk hasil terbaik.
          <br/>
          Fitur kamera memerlukan <strong>HTTPS</strong> atau <strong>localhost</strong>.
        </p>
      )}
    </div>
  );
}
