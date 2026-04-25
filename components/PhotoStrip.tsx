"use client";

import { useRef, useEffect } from "react";
import { FRAMES, type FrameId } from "./FrameSelector";
import { FILTERS, type FilterId } from "./FilterSelector";

interface PhotoStripProps {
  photos: string[];       // base64 data URLs
  frameId: FrameId;
  filterId: FilterId;
  onDownload: (canvas: HTMLCanvasElement) => void;
  onRetake: () => void;
}

const STRIP_W = 420; // Sedikit lebih lebar
const PHOTO_W = 340;
const PHOTO_H = 255;
const PAD     = 40;  // Padding lebih lega
const GAP     = 20;  // Jarak antar foto lebih estetik
const LABEL_H = 70;  // Area logo lebih tinggi
const CORNER_RADIUS = 20;

export default function PhotoStrip({
  photos,
  frameId,
  filterId,
  onDownload,
  onRetake,
}: PhotoStripProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frame  = FRAMES.find((f) => f.id === frameId)!;
  const filter = FILTERS.find((f) => f.id === filterId)!;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || photos.length === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const n       = photos.length;
    const stripH  = PAD * 2 + n * PHOTO_H + (n - 1) * GAP + LABEL_H;
    canvas.width  = STRIP_W;
    canvas.height = stripH;

    // ── Enhanced Background with gradient ──
    const gradient = ctx.createLinearGradient(0, 0, 0, stripH);
    
    // Create beautiful gradient based on frame
    if (frame.id === "pink") {
      gradient.addColorStop(0, "#fce7f3");
      gradient.addColorStop(0.5, "#f9a8d4");
      gradient.addColorStop(1, "#ec4899");
    } else if (frame.id === "blue") {
      gradient.addColorStop(0, "#dbeafe");
      gradient.addColorStop(0.5, "#93c5fd");
      gradient.addColorStop(1, "#3b82f6");
    } else if (frame.id === "black") {
      gradient.addColorStop(0, "#374151");
      gradient.addColorStop(0.5, "#1f2937");
      gradient.addColorStop(1, "#111827");
    } else {
      gradient.addColorStop(0, "#f8fafc");
      gradient.addColorStop(0.5, "#e2e8f0");
      gradient.addColorStop(1, "#cbd5e1");
    }
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, STRIP_W, stripH);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, STRIP_W, stripH);

    ctx.save();
    ctx.globalAlpha = 0.1;
    for (let i = 0; i < 20; i++) {
      const x = Math.random() * STRIP_W;
      const y = Math.random() * stripH;
      const size = Math.random() * 30 + 10;
      
      ctx.fillStyle = frame.id === "black" ? "#ffffff" : "#000000";
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // load all images then draw
    const imgs = photos.map((src) => {
      const img = new Image();
      img.src = src;
      return img;
    });

    const drawAll = () => {
      // ── Enhanced photos with shadows and borders ──
      imgs.forEach((img, i) => {
        const x = (STRIP_W - PHOTO_W) / 2;
        const y = PAD + i * (PHOTO_H + GAP);

        // Drop shadow
        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
        ctx.shadowBlur = 15;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 8;
        
        // Photo background (white border effect)
        ctx.fillStyle = "#ffffff";
        roundRect(ctx, x - 8, y - 8, PHOTO_W + 16, PHOTO_H + 16, CORNER_RADIUS + 4);
        ctx.fill();
        ctx.restore();

        // clip to rounded rect for photo
        ctx.save();
        roundRect(ctx, x, y, PHOTO_W, PHOTO_H, CORNER_RADIUS);
        ctx.clip();

        // Draw photo with enhanced quality (Center Crop / Object-Fit: Cover)
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        
        const imgRatio = img.width / img.height;
        const targetRatio = PHOTO_W / PHOTO_H;
        let sx, sy, sw, sh;
        
        if (imgRatio > targetRatio) {
          // Image is wider than target
          sh = img.height;
          sw = img.height * targetRatio;
          sx = (img.width - sw) / 2;
          sy = 0;
        } else {
          // Image is taller than target
          sw = img.width;
          sh = img.width / targetRatio;
          sx = 0;
          sy = (img.height - sh) / 2;
        }
        
        ctx.drawImage(img, sx, sy, sw, sh, x, y, PHOTO_W, PHOTO_H);

        ctx.restore();

        // Enhanced photo border with gradient
        ctx.save();
        const borderGradient = ctx.createLinearGradient(x, y, x + PHOTO_W, y + PHOTO_H);
        borderGradient.addColorStop(0, "rgba(255,255,255,0.8)");
        borderGradient.addColorStop(0.5, "rgba(255,255,255,0.4)");
        borderGradient.addColorStop(1, "rgba(255,255,255,0.8)");
        
        ctx.strokeStyle = borderGradient;
        ctx.lineWidth = 3;
        roundRect(ctx, x, y, PHOTO_W, PHOTO_H, CORNER_RADIUS);
        ctx.stroke();
        ctx.restore();

        // Photo number badge
        ctx.save();
        const badgeX = x + PHOTO_W - 30;
        const badgeY = y + 15;
        
        // Badge background
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.beginPath();
        ctx.arc(badgeX, badgeY, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // Badge number
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 14px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText((i + 1).toString(), badgeX, badgeY);
        ctx.restore();
      });

      // ── Enhanced Bottom label with gradient ──
      const labelY = stripH - LABEL_H;
      
      // Label background gradient
      const labelGradient = ctx.createLinearGradient(0, labelY, 0, stripH);
      if (frame.id === "black") {
        labelGradient.addColorStop(0, "#1f2937");
        labelGradient.addColorStop(1, "#111827");
      } else {
        labelGradient.addColorStop(0, "rgba(255, 255, 255, 0.9)");
        labelGradient.addColorStop(1, "rgba(255, 255, 255, 0.7)");
      }
      
      ctx.fillStyle = labelGradient;
      roundRect(ctx, 0, labelY, STRIP_W, LABEL_H, 0);
      ctx.fill();

      // Decorative line
      ctx.save();
      ctx.strokeStyle = frame.textColor + "40";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(PAD, labelY + 15);
      ctx.lineTo(STRIP_W - PAD, labelY + 15);
      ctx.stroke();
      ctx.restore();

      // Main title with enhanced styling
      ctx.fillStyle = frame.textColor;
      ctx.font = "bold 20px 'Playfair Display', serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      
      // Text shadow for better readability
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;
      ctx.fillText("✦ SnapBooth ✦", STRIP_W / 2, labelY + 20);
      ctx.restore();

      // Date and filter info
      ctx.font = "12px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = frame.textColor + "CC";
      const now = new Date();
      const dateStr = now.toLocaleDateString("id-ID", { 
        day: "2-digit", 
        month: "short", 
        year: "numeric" 
      });
      
      // Left side - Date
      ctx.textAlign = "left";
      ctx.fillText(`📅 ${dateStr}`, PAD, labelY + 45);
      
      // Right side - Filter
      ctx.textAlign = "right";
      const filterText = filter.id !== "normal" ? `${filter.emoji} ${filter.label}` : "✨ Original";
      ctx.fillText(filterText, STRIP_W - PAD, labelY + 45);
      
      // Center - Frame info
      ctx.textAlign = "center";
      ctx.fillText(`${frame.emoji} ${frame.label}`, STRIP_W / 2, labelY + 45);
    };

    // Wait until all images load
    let loaded = 0;
    imgs.forEach((img) => {
      if (img.complete) {
        loaded++;
        if (loaded === imgs.length) drawAll();
      } else {
        img.onload = () => {
          loaded++;
          if (loaded === imgs.length) drawAll();
        };
      }
    });
    if (imgs.every((i) => i.complete)) drawAll();
  }, [photos, frameId, filterId, frame, filter]);

  // helper: draw rounded rect path
  function roundRect(
    ctx: CanvasRenderingContext2D,
    x: number, y: number, w: number, h: number, r: number
  ) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (canvas) onDownload(canvas);
  };

  return (
    <div className="animate-scale-in flex flex-col items-center gap-8">
      {/* strip preview with enhanced effects */}
      <div className="relative group">
        {/* Multiple glow layers for depth */}
        <div 
          className="absolute -inset-8 rounded-3xl blur-3xl opacity-20 group-hover:opacity-40 transition-opacity duration-700 animate-pulse"
          style={{ background: `radial-gradient(circle, ${frame.borderColor}88, ${frame.borderColor}22)` }}
        />
        <div 
          className="absolute -inset-4 rounded-3xl blur-xl opacity-30 group-hover:opacity-60 transition-opacity duration-500"
          style={{ background: `linear-gradient(45deg, ${frame.borderColor}66, ${frame.borderColor}33)` }}
        />
        
        {/* Main strip container with enhanced styling */}
        <div className="relative group-hover:scale-105 transition-all duration-700 ease-out">
          {/* Outer frame with gradient border */}
          <div 
            className="p-2 rounded-3xl"
            style={{ 
              background: `linear-gradient(135deg, ${frame.borderColor}AA, ${frame.borderColor}66, ${frame.borderColor}AA)`,
              boxShadow: `0 25px 80px ${frame.borderColor}44, 0 0 0 1px ${frame.borderColor}33`
            }}
          >
            {/* Inner container */}
            <div className="relative rounded-2xl overflow-hidden bg-white/10 backdrop-blur-sm">
              <canvas 
                ref={canvasRef} 
                className="block w-full h-auto rounded-2xl mx-auto shadow-inner" 
                style={{ maxWidth: 320 }} 
              />
              
              {/* Holographic shine effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1500 ease-out rounded-2xl" />
              
              {/* Corner decorations */}
              <div className="absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 border-white/40 rounded-tl-lg" />
              <div className="absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 border-white/40 rounded-tr-lg" />
              <div className="absolute bottom-2 left-2 w-4 h-4 border-l-2 border-b-2 border-white/40 rounded-bl-lg" />
              <div className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 border-white/40 rounded-br-lg" />
            </div>
          </div>
          
          {/* Floating quality badge */}
          <div className="absolute -top-3 -right-3 glass rounded-full px-3 py-1 border border-white/30 shadow-sm">
            <span className="text-gray-700 text-xs font-bold flex items-center gap-1">
              <span className="text-yellow-400 animate-bounce-gentle">⭐</span>
              HD Quality
            </span>
          </div>
        </div>
      </div>

      {/* Enhanced action buttons */}
      <div className="flex gap-6 flex-wrap justify-center">
        <button
          onClick={handleDownload}
          className="group relative btn-shimmer flex items-center gap-3 rounded-2xl px-10 py-5 text-white font-bold text-xl shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-110 active:scale-95 overflow-hidden"
        >
          {/* Button background effects */}
          <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 via-blue-400/20 to-purple-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          <span className="relative z-10 text-3xl group-hover:animate-bounce-gentle">⬇️</span>
          <span className="relative z-10">Download PNG</span>
          
          {/* Enhanced shine effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
          
          {/* Pulse ring on hover */}
          <div className="absolute inset-0 rounded-2xl border-2 border-white/50 opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300" />
        </button>
        
        <button
          onClick={onRetake}
          className="group relative btn-secondary rounded-2xl px-10 py-5 text-gray-700 font-bold text-xl transition-all duration-300 hover:scale-110 flex items-center gap-3 overflow-hidden"
        >
          {/* Button background effects */}
          <div className="absolute inset-0 bg-gradient-to-r from-orange-400/10 via-red-400/10 to-pink-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          <span className="relative z-10 text-3xl group-hover:animate-bounce-gentle">🔄</span>
          <span className="relative z-10">Ulangi Foto</span>
          
          {/* Enhanced shine effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
        </button>
      </div>
      
      {/* Enhanced success message with stats */}
      <div className="glass-strong rounded-2xl px-8 py-4 animate-fade-in delay-300 border border-white/20">
        <div className="flex flex-col items-center gap-2">
          <p className="text-gray-800 font-bold text-lg flex items-center gap-3">
            <span className="text-green-400 animate-bounce-gentle text-2xl">🎉</span>
            Foto strip berhasil dibuat!
            <span className="text-green-400 animate-bounce-gentle text-2xl">🎉</span>
          </p>
          
          <div className="flex gap-6 text-sm text-gray-600">
            <div className="flex items-center gap-2">
              <span className="text-blue-400">📸</span>
              <span>{photos.length} Photos</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-purple-400">🎨</span>
              <span>{filter.label} Filter</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-pink-400">🖼️</span>
              <span>{frame.label} Frame</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
