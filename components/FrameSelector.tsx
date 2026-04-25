"use client";

export type FrameId = "classic" | "pink" | "blue" | "black";

export interface Frame {
  id: FrameId;
  label: string;
  emoji: string;
  bg: string;          // Tailwind bg class for preview
  borderColor: string; // CSS colour for canvas border
  textColor: string;   // CSS colour for canvas label
  labelBg: string;     // CSS colour for canvas label background
}

export const FRAMES: Frame[] = [
  {
    id: "classic",
    label: "Classic White",
    emoji: "🤍",
    bg: "bg-white border-gray-200",
    borderColor: "#ffffff",
    textColor: "#555555",
    labelBg: "#f5f5f5",
  },
  {
    id: "pink",
    label: "Pink Cute",
    emoji: "🌸",
    bg: "bg-pink-50 border-pink-300",
    borderColor: "#f9a8d4",
    textColor: "#be185d",
    labelBg: "#fce7f3",
  },
  {
    id: "blue",
    label: "Blue Modern",
    emoji: "💙",
    bg: "bg-blue-50 border-blue-300",
    borderColor: "#93c5fd",
    textColor: "#1d4ed8",
    labelBg: "#dbeafe",
  },
  {
    id: "black",
    label: "Black Elegant",
    emoji: "🖤",
    bg: "bg-gray-900 border-gray-700",
    borderColor: "#1f2937",
    textColor: "#e5e7eb",
    labelBg: "#111827",
  },
];

interface FrameSelectorProps {
  selected: FrameId;
  onChange: (id: FrameId) => void;
}

export default function FrameSelector({ selected, onChange }: FrameSelectorProps) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
        Frame
      </p>
      <div className="flex gap-2 flex-wrap">
        {FRAMES.map((f) => (
          <button
            key={f.id}
            onClick={() => onChange(f.id)}
            title={f.label}
            className={`
              flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium border-2 transition-all duration-200
              ${f.bg}
              ${selected === f.id
                ? "scale-105 shadow-md ring-2 ring-pink-400 ring-offset-1"
                : "opacity-70 hover:opacity-100 hover:scale-105"}
            `}
          >
            <span>{f.emoji}</span>
            <span className={f.id === "black" ? "text-gray-200" : "text-gray-700"}>
              {f.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
