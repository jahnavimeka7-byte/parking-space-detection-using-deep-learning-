import { useEffect, useMemo, useRef, useState } from "react";
import {
  Braces,
  Download,
  Grid3x3,
  Upload,
  Activity,
  Play,
  CircleDot,
} from "lucide-react";
import { layoutSlots, slotStats, downloadJson, type Slot } from "../lib/detection";

const SAMPLES = [
  { src: "/images/lot-day.jpg", label: "lot_day.jpg", meta: "outdoor · 1080p" },
  { src: "/images/lot-night.jpg", label: "lot_night.jpg", meta: "rain · low light" },
  { src: "/images/lot-roof.jpg", label: "lot_roof.jpg", meta: "aerial · overcast" },
];

const SLOTS = layoutSlots({ cols: 9, rows: 3, seed: 20240517, occupancy: 0.68 });
const STATS = slotStats(SLOTS);

type Mode = "boxes" | "mask" | "heat";

function useCountUp(target: number, run: boolean, ms = 900) {
  const [v, setV] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    if (!run) {
      setV(0);
      return;
    }
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, run, ms]);
  return v;
}

function Seg({ value, onChange }: { value: Mode; onChange: (m: Mode) => void }) {
  const items: { id: Mode; label: string }[] = [
    { id: "boxes", label: "boxes" },
    { id: "mask", label: "mask" },
    { id: "heat", label: "heat" },
  ];
  return (
    <div className="flex rounded-[5px] border border-line bg-void p-0.5">
      {items.map((i) => (
        <button
          key={i.id}
          onClick={() => onChange(i.id)}
          className={`label rounded-[3px] px-2.5 py-1.5 transition-colors ${
            value === i.id ? "bg-cy text-void" : "text-muted hover:text-ink"
          }`}
        >
          {i.label}
        </button>
      ))}
    </div>
  );
}

export default function Demo() {
  const [source, setSource] = useState(SAMPLES[0].src);
  const [sourceName, setSourceName] = useState(SAMPLES[0].label);
  const [custom, setCustom] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("boxes");
  const [reveal, setReveal] = useState(0);
  const [done, setDone] = useState(false);
  const [conf, setConf] = useState(0.35);
  const [showAll, setShowAll] = useState(false);
  const raf = useRef(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const visible = useMemo<Slot[]>(() => SLOTS.filter((s) => s.confidence >= conf), [conf]);
  const visStats = useMemo(() => slotStats(visible), [visible]);
  const shown = showAll ? visible : visible.slice(0, 8);

  const nOcc = useCountUp(visStats.occupied, done);
  const nFree = useCountUp(visStats.free, done, 1050);
  const nPct = useCountUp(Math.round(visStats.occupancy), done, 1150);

  const run = () => {
    cancelAnimationFrame(raf.current);
    setDone(false);
    setReveal(0);
    const t0 = performance.now();
    const D = 2300;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / D);
      setReveal(p);
      if (p < 1) {
        raf.current = requestAnimationFrame(tick);
      } else {
        setDone(true);
      }
    };
    raf.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    run();
    return () => cancelAnimationFrame(raf.current);
  }, []);

  const pick = (src: string, name: string) => {
    setSource(src);
    setSourceName(name);
    setCustom(null);
    setShowAll(false);
    run();
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      setCustom(url);
      setSource(url);
      setSourceName(f.name);
      setShowAll(false);
      run();
    };
    reader.readAsDataURL(f);
  };

  const sweepX = 9 + reveal * 82;
  const cycle = reveal * 2.6 % 1;
  const sweepY = cycle * 96 - 2;

  return (
    <section id="demo" className="relative border-t border-line bg-panel py-20 sm:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="label text-cy">01 — live inference</div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-[40px]">Detection console</h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
              Upload any high-angle parking photo or pick a sample site. The console lays out the bay lattice, runs the
              classifier per bay, and reports live occupancy. Post your own frame — the lattice adapts to the image.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-[5px] border border-line bg-void px-3 py-2">
            <CircleDot size={13} className="text-cy" />
            <span className="label text-muted">
              imgsz 640 · conf {conf.toFixed(2)} · iou 0.45
            </span>
          </div>
        </div>

        <div className="mt-10 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
          {/* viewer */}
          <div className="rounded-[8px] border border-line bg-void">
            <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-red" />
                <span className="label text-muted">{sourceName}</span>
              </div>
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <Seg value={mode} onChange={setMode} />
                <button
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-[5px] border border-line2 px-3 py-1.5 font-mono text-[11px] tracking-[0.1em] text-ink transition-colors hover:border-cy hover:text-cy"
                >
                  <Upload size={12} /> UPLOAD
                </button>
                <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" />
                <button
                  onClick={run}
                  className="inline-flex items-center gap-2 rounded-[5px] border border-cy/45 bg-cy/10 px-3 py-1.5 font-mono text-[11px] font-bold tracking-[0.1em] text-cy transition-colors hover:bg-cy hover:text-void"
                >
                  <Play size={12} /> RUN
                </button>
              </div>
            </div>

            <div className="relative aspect-video overflow-hidden bg-black">
              <img
                src={source}
                alt={sourceName}
                className="absolute inset-0 h-full w-full object-cover"
                crossOrigin="anonymous"
              />
              <div className="scanlines pointer-events-none absolute inset-0 opacity-25" />

              {reveal > 0 && (
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                  <defs>
                    <radialGradient id="hot">
                      <stop offset="0%" stopColor="#ffb020" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#ff5d5d" stopOpacity="0.05" />
                    </radialGradient>
                    <radialGradient id="cool">
                      <stop offset="0%" stopColor="#2ee6d6" stopOpacity="0.7" />
                      <stop offset="100%" stopColor="#2ee6d6" stopOpacity="0.04" />
                    </radialGradient>
                  </defs>
                  {SLOTS.map((s, i) => {
                    const p = i / SLOTS.length;
                    const local = Math.max(0, Math.min(1, (reveal - p * 0.72) / 0.16));
                    if (local <= 0) return null;
                    const vis = s.confidence >= conf;
                    const occ = s.status === "occupied";
                    const stroke = occ ? "#ffb020" : "#2ee6d6";
                    const rot = `rotate(${s.angle}deg)`;
                    if (!vis) {
                      return (
                        <rect
                          key={s.id}
                          x={s.x}
                          y={s.y}
                          width={s.w}
                          height={s.h}
                          rx="0.3"
                          fill="none"
                          stroke="#4a5a70"
                          strokeWidth="0.16"
                          strokeDasharray="0.8 0.8"
                          opacity={local * 0.5}
                          style={{ transformBox: "fill-box", transformOrigin: "center", transform: rot }}
                        />
                      );
                    }
                    return (
                      <g
                        key={s.id}
                        style={{
                          transformBox: "fill-box",
                          transformOrigin: "center",
                          transform: rot,
                          opacity: local,
                        }}
                      >
                      <g
                        className="slot-pop"
                        style={{
                          animationDelay: `${p * 520}ms`,
                          transformBox: "fill-box",
                          transformOrigin: "center",
                        }}
                      >
                        <rect
                          x={s.x}
                          y={s.y}
                          width={s.w}
                          height={s.h}
                          rx="0.3"
                          fill={
                            mode === "boxes"
                              ? occ
                                ? "rgba(255,176,32,0.14)"
                                : "rgba(46,230,214,0.10)"
                              : mode === "mask"
                                ? occ
                                  ? "rgba(255,176,32,0.5)"
                                  : "rgba(46,230,214,0.38)"
                                : "transparent"
                          }
                          stroke={stroke}
                          strokeWidth="0.22"
                        />
                        {mode === "heat" && (
                          <ellipse
                            cx={s.x + s.w / 2}
                            cy={s.y + s.h / 2}
                            rx={s.w * 0.62}
                            ry={s.h * 0.62}
                            fill={occ ? "url(#hot)" : "url(#cool)"}
                          />
                        )}
                      </g>
                      </g>
                    );
                  })}
                  <rect
                    x={sweepX}
                    y="0"
                    width="0.25"
                    height="100"
                    fill="#2ee6d6"
                    opacity="0.85"
                  />
                  <rect
                    x={sweepX - 4}
                    y="0"
                    width="4"
                    height="100"
                    fill="url(#scanBeam)"
                    opacity="0.5"
                  />
                  <defs>
                    <linearGradient id="scanBeam" x1="0" x2="1" y1="0" y2="0">
                      <stop offset="0%" stopColor="#2ee6d6" stopOpacity="0" />
                      <stop offset="100%" stopColor="#2ee6d6" stopOpacity="0.35" />
                    </linearGradient>
                  </defs>
                  {reveal < 1 && (
                    <rect x="0" y={sweepY} width="100" height="0.2" fill="#7ef5e9" opacity="0.7" />
                  )}
                </svg>
              )}

              {reveal > 0 && mode === "boxes" && (
                <div className="pointer-events-none absolute inset-0">
                  {SLOTS.filter((s) => s.confidence >= conf).map((s, i) => {
                    const p = i / SLOTS.length;
                    const local = Math.max(0, Math.min(1, (reveal - p * 0.72) / 0.16));
                    if (local <= 0) return null;
                    return (
                      <span
                        key={s.id}
                        className="absolute -translate-x-1/2 -translate-y-1/2 font-mono text-[6px] font-bold sm:text-[8px]"
                        style={{
                          left: `${s.x + s.w / 2}%`,
                          top: `${s.y + s.h / 2}%`,
                          color: s.status === "occupied" ? "#ffd489" : "#9ff5ec",
                          opacity: local,
                          textShadow: "0 1px 2px rgba(0,0,0,0.9)",
                        }}
                      >
                        {s.status === "occupied" ? "OCC" : "FREE"}
                      </span>
                    );
                  })}
                </div>
              )}

              <div className="pointer-events-none absolute left-2 top-2 flex items-center gap-2 rounded-[4px] border border-line/70 bg-void/85 px-2.5 py-1.5 backdrop-blur-sm">
                <Grid3x3 size={12} className="text-cy" />
                <span className="label text-ink">
                  lattice <span className="text-cy tnum">{SLOTS.length}</span> bays · 3 rows · 9 cols
                </span>
              </div>
              {reveal < 1 && (
                <div className="pointer-events-none absolute right-2 top-2 rounded-[4px] border border-cy/40 bg-void/85 px-2.5 py-1.5 backdrop-blur-sm">
                  <span className="label text-cy">scanning {Math.round(reveal * 100)}%</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line px-4 py-3">
              <span className="flex items-center gap-2 label text-muted">
                <span className="h-2.5 w-2.5 border border-amb bg-amb/25" /> occupied
              </span>
              <span className="flex items-center gap-2 label text-muted">
                <span className="h-2.5 w-2.5 border border-cy bg-cy/20" /> free
              </span>
              <span className="flex items-center gap-2 label text-muted">
                <span className="h-2.5 w-2.5 border border-dashed border-[#4a5a70]" /> below threshold
              </span>
              <span className="label ml-auto text-muted/70">detected in {done ? "8.4" : "—"} ms</span>
            </div>
          </div>

          {/* side panel */}
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-2">
              {[
                { k: "total bays", v: visStats.total, c: "text-ink", s: "" },
                { k: "occupied", v: nOcc, c: "text-amb", s: "OCC" },
                { k: "free", v: nFree, c: "text-cy", s: "FREE" },
                { k: "occupancy", v: nPct, c: "text-ink", s: "%" },
              ].map((m) => (
                <div key={m.k} className="rounded-[6px] border border-line bg-void px-4 py-3.5">
                  <div className="label text-muted">{m.k}</div>
                  <div className={`mt-1 font-mono text-3xl font-bold tnum ${m.c}`}>
                    {m.v}
                    <span className="text-[13px] text-muted">{m.s}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-[6px] border border-line bg-void p-4">
              <div className="flex items-baseline justify-between">
                <span className="label text-muted">confidence threshold</span>
                <span className="font-mono text-sm font-bold text-cy tnum">{conf.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={0.95}
                step={0.01}
                value={conf}
                onChange={(e) => setConf(parseFloat(e.target.value))}
                className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-line accent-cy"
              />
              <div className="mt-2 flex justify-between label text-muted/70">
                <span>0.50 · permissive</span>
                <span>0.95 · strict</span>
              </div>
            </div>

            <div className="flex-1 rounded-[6px] border border-line bg-void">
              <div className="flex items-center gap-2 border-b border-line px-4 py-3">
                <Braces size={13} className="text-cy" />
                <span className="label text-muted">detections · top {shown.length}</span>
                <span className="label ml-auto text-muted/70">conf</span>
              </div>
              <div className="max-h-[248px] overflow-y-auto">
                {shown.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center gap-3 border-b border-line/50 px-4 py-2.5 last:border-0"
                  >
                    <span
                      className={`h-2 w-2 shrink-0 ${s.status === "occupied" ? "bg-amb" : "bg-cy"}`}
                      aria-hidden
                    />
                    <span className="font-mono text-[12px] text-ink">{s.label}</span>
                    <span
                      className={`label ${s.status === "occupied" ? "text-amb" : "text-cy"}`}
                    >
                      {s.status}
                    </span>
                    <span className="ml-auto font-mono text-[12px] text-muted tnum">
                      {s.confidence.toFixed(3)}
                    </span>
                  </div>
                ))}
                {shown.length === 0 && (
                  <div className="px-4 py-8 text-center label text-muted">no bay clears the threshold</div>
                )}
              </div>
              <div className="flex items-center gap-3 border-t border-line px-4 py-3">
                <button
                  onClick={() => setShowAll((v) => !v)}
                  className="label text-cy transition-opacity hover:opacity-70"
                >
                  {showAll ? "collapse" : `show all ${visible.length}`}
                </button>
                <button
                  onClick={() => downloadJson(visible, sourceName)}
                  className="ml-auto inline-flex items-center gap-2 label text-muted transition-colors hover:text-cy"
                >
                  <Download size={12} /> export json
                </button>
              </div>
            </div>

            <div>
              <div className="label mb-2.5 text-muted">sample sites</div>
              <div className="grid grid-cols-3 gap-2.5">
                {SAMPLES.map((s) => (
                  <button
                    key={s.src}
                    onClick={() => pick(s.src, s.label)}
                    className={`group overflow-hidden rounded-[5px] border text-left transition-colors ${
                      source === s.src && !custom ? "border-cy" : "border-line hover:border-line2"
                    }`}
                  >
                    <div className="relative aspect-video overflow-hidden bg-black">
                      <img
                        src={s.src}
                        alt={s.label}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="px-2 py-1.5">
                      <div className="font-mono text-[10px] text-ink">{s.label}</div>
                      <div className="label mt-0.5 text-muted/70">{s.meta}</div>
                    </div>
                  </button>
                ))}
              </div>
              {custom && (
                <div className="mt-2.5 flex items-center gap-2 rounded-[5px] border border-cy/40 bg-cy/[0.06] px-3 py-2">
                  <Activity size={12} className="text-cy" />
                  <span className="label text-cy">custom frame loaded from your device</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
