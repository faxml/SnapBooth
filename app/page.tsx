"use client";
import dynamic from "next/dynamic";

const CameraBooth = dynamic(() => import("@/components/CameraBooth"), {
  ssr: false,
});

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden py-10">
      {/* ── Floating Decorative Blobs ── */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-pink-400 opacity-20 blur-3xl animate-float" />
      <div className="pointer-events-none absolute top-1/2 -right-24 h-80 w-80 rounded-full bg-blue-400 opacity-20 blur-3xl animate-float delay-300" />
      <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-purple-400 opacity-20 blur-3xl animate-float delay-500" />

      {/* ── Hero Header ── */}
      <header className="relative z-10 text-center mb-10">
        <div className="animate-fade-in-up px-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/40 backdrop-blur-md px-4 py-1.5 border border-white/40 shadow-sm mb-6">
            <span className="animate-pulse text-pink-500 text-lg">✨</span>
            <span className="text-xs font-bold uppercase tracking-widest text-pink-700"> Online Photobooth</span>
          </div>
          
          <h1
            className="text-6xl font-black tracking-tighter text-gray-900 md:text-8xl drop-shadow-sm"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Snap<span className="text-transparent bg-clip-text bg-gradient-to-br from-pink-500 via-purple-500 to-blue-500">Booth</span>
          </h1>
          <p className="mt-4 text-gray-600 text-base md:text-xl max-w-lg mx-auto font-medium leading-relaxed">
            Abadikan momen seru dengan template estetik & filter premium langsung dari browsermu!
          </p>
        </div>
      </header>

      {/* ── How-To Section ── */}
      <section className="mx-auto max-w-3xl px-4 pb-6 animate-fade-in-up delay-200">
        <div className="glass rounded-3xl p-6 shadow-xl border border-white/50">
          <h2 className="text-center text-xl font-bold text-gray-800 mb-5 flex items-center justify-center gap-2">
            🎯 <span className="tracking-tight">Cara Pakai SnapBooth</span>
          </h2>
          <ol className="grid grid-cols-2 gap-4 md:grid-cols-4 text-center text-sm">
            {[
              { icon: "🖼️", step: "1", label: "Pilih Frame & Filter", color: "text-pink-600" },
              { icon: "📷", step: "2", label: 'Klik "Mulai Foto"', color: "text-blue-600" },
              { icon: "⏱️", step: "3", label: "Countdown 3 detik", color: "text-purple-600" },
              { icon: "⬇️", step: "4", label: "Download strip foto", color: "text-orange-600" },
            ].map((item) => (
              <div
                key={item.step}
                className="flex flex-col items-center gap-2 rounded-2xl bg-white/90 p-4 shadow-md border border-gray-100 transition-transform hover:scale-105"
              >
                <span className="text-3xl mb-1">{item.icon}</span>
                <span className={`font-bold uppercase text-[10px] tracking-widest ${item.color}`}>Step {item.step}</span>
                <span className="font-semibold text-gray-700 leading-tight">{item.label}</span>
              </div>
            ))}
          </ol>
          <p className="mt-5 text-center text-xs font-medium text-gray-500 bg-gray-50/50 py-2 rounded-xl border border-gray-100">
            ⚠️ Izin kamera diperlukan. Hanya berjalan di <strong>localhost</strong> atau <strong>HTTPS</strong>.
          </p>
        </div>
      </section>

      {/* ── Main App ── */}
      <section className="px-4 pb-16">
        <CameraBooth />
      </section>

      {/* ── Footer ── */}
      <footer className="py-10 text-center animate-fade-in delay-500">
        <div className="inline-block px-6 py-2 rounded-2xl bg-white/50 backdrop-blur-sm border border-white/20 shadow-sm">
          <p className="text-sm font-medium text-gray-600">
            Made with ❤️ · SnapBooth &copy; {new Date().getFullYear()}
          </p>
          <p className="text-xs font-bold text-gray-400 mt-1 tracking-widest uppercase">
            Hak Cipta: Hasma Wasilatul Al Fariz
          </p>
        </div>
      </footer>
    </main>
  );
}
