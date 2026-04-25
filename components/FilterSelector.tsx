"use client";

export type FilterId = "normal" | "grayscale" | "sepia" | "bright" | "vintage";

export interface Filter {
  id: FilterId;
  label: string;
  emoji: string;
  css: string;   // CSS filter string applied to <video> & canvas
}

export const FILTERS: Filter[] = [
  {
    id: "normal",
    label: "Normal",
    emoji: "✨",
    css: "none",
  },
  {
    id: "grayscale",
    label: "B&W",
    emoji: "🖤",
    css: "grayscale(100%)",
  },
  {
    id: "sepia",
    label: "Sepia",
    emoji: "🍂",
    css: "sepia(80%)",
  },
  {
    id: "bright",
    label: "Bright",
    emoji: "☀️",
    css: "brightness(1.35) saturate(1.2)",
  },
  {
    id: "vintage",
    label: "Vintage",
    emoji: "📷",
    css: "sepia(40%) contrast(1.1) brightness(0.9) saturate(0.85)",
  },
];

interface FilterSelectorProps {
  selected: FilterId;
  onChange: (id: FilterId) => void;
}

export default function FilterSelector({ selected, onChange }: FilterSelectorProps) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
        Filter
      </p>
      <div className="flex gap-2 flex-wrap">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => onChange(f.id)}
            title={f.label}
            className={`
              flex flex-col items-center gap-0.5 rounded-xl px-3 py-2 text-xs font-medium border-2 transition-all duration-200 bg-white
              ${selected === f.id
                ? "border-pink-400 scale-110 shadow-md ring-2 ring-pink-300 ring-offset-1 text-pink-600"
                : "border-gray-200 text-gray-600 opacity-70 hover:opacity-100 hover:scale-105"}
            `}
          >
            <span className="text-xl">{f.emoji}</span>
            <span>{f.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
