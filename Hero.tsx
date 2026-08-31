import { useEffect, useRef, useState } from "react";
import { ArrowRight, Crosshair, ScanLine } from "lucide-react";
import { layoutSlots, slotStats } from "../lib/detection";

const HERO_SLOTS = layoutSlots({ cols: 9, rows: 3, seed: 4211, occupancy: 0.74 });

function useCountUp(target: number, run: boolean, ms = 1200) {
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

export default function Hero() {
  const stats = slotStats(HERO_SLOTS);
  const [anno, setAnno] = useState(false);
  const count = useCountUp(stats.occupied, anno);

  useEffect(() => {
    const t = setTimeout(() => setAnno(true), 650);
    return () => clearTimeout(t);
  }, []);

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section id="top" className="relative overflow-hidden pt-[62px]">
      <div className="absolute inset-0">
        <img src="/images/lot-day.jpg" alt="Aerial view of a parking lot" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-void via-void/92 to-void/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-void via-transparent to-void/70" />
        <div className="grid-bg absolute inset-0 opacity-70" />
        <div className="scanlines absolute inset-0 opacity-30" />
      </div>

      <div className="relative mx-auto grid max-w-[1400px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
        <div>
          <div className="inline-flex items-center gap-2.5 rounded-full border border-cy/30 bg-cy/[0.07] py-1.5 pl-2 pr-3.5">
            <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-cy" />
            <span className="label text-cy2">model online · yolov8n-parking · 118 fps</span>
          </div>

          <h1 className="mt-6 text-[40px] font-bold leading-[1.02] tracking-tight text-ink sm:text-[58px] lg:text-[68px]">
            Parking space
            <br />
            detection,
            <br />
            <span className="text-cy">bay by bay.</span>
          </h1>

          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
            An end-to-end computer vision system that reads a live camera feed and classifies every parking bay as
            <span className="text-ink"> occupied</span> or <span className="text-ink">free</span> — segmentation-based slot
            layout, a detector fine-tuned on PKLot and CNRPark-EXT, and a TensorRT runtime that holds 118 FPS on a
            Jetson Orin Nano.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => go("demo")}
              className="group inline-flex items-center gap-2.5 rounded-[5px] bg-cy px-5 py-3 font-mono text-[12px] font-bold tracking-[0.14em] text-void transition-transform hover:-translate-y-0.5"
            >
              RUN ON YOUR IMAGE
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => go("training")}
              className="inline-flex items-center gap-2.5 rounded-[5px] border border-line2 px-5 py-3 font-mono text-[12px] font-bold tracking-[0.14em] text-ink transition-colors hover:border-cy hover:text-cy"
            >
              VIEW TRAINING RUN
            </button>
          </div>

          <dl className="mt-12 grid max-w-2xl grid-cols-2 gap-px overflow-hidden rounded-[6px] border border-line bg-line sm:grid-cols-4">
            {[
              { v: "94.1", u: "%", k: "mAP@0.5" },
              { v: "118", u: "fps", k: "edge inference" },
              { v: "48", u: "lots", k: "capture sites" },
              { v: "2", u: "cls", k: "occupied / free" },
            ].map((s) => (
              <div key={s.k} className="bg-void/80 px-4 py-4">
                <div className="font-mono text-2xl font-bold text-cy tnum">
                  {s.v}
                  <span className="ml-1 text-[11px] text-muted">{s.u}</span>
                </div>
                <div className="label mt-1.5 text-muted">{s.k}</div>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="rounded-[8px] border border-line bg-panel p-2.5 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]">
            <div className="mb-2 flex items-center justify-between px-1.5 py-1">
              <div className="flex items-center gap-2">
                <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-red" />
                <span className="label text-muted">CAM_04 · NORTH DECK · 1920×1080</span>
              </div>
              <span className="label text-cy">118 FPS</span>
            </div>

            <div className="relative aspect-video overflow-hidden rounded-[5px] bg-black">
              <img
                src="/images/lot-day.jpg"
                alt="Parking lot with detection overlay"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                <g style={{ transform: "scale(1)", transformOrigin: "50% 50%" }}>
                  {HERO_SLOTS.map((s, i) => (
                    <g
                      key={s.id}
                      style={{
                        transformBox: "fill-box",
                        transformOrigin: "center",
                        transform: `rotate(${s.angle}deg)`,
                        opacity: anno ? 1 : 0,
                      }}
                    >
                    <g
                      className="slot-pop"
                      style={{
                        animationDelay: `${i * 32}ms`,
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
                        fill={s.status === "occupied" ? "rgba(255,176,32,0.16)" : "rgba(46,230,214,0.12)"}
                        stroke={s.status === "occupied" ? "#ffb020" : "#2ee6d6"}
                        strokeWidth="0.22"
                      />
                    </g>
                    </g>
                  ))}
                </g>
              </svg>
              <div className="absolute bottom-2 left-2 flex items-center gap-2 rounded-[4px] border border-line/80 bg-void/85 px-2.5 py-1.5 backdrop-blur-sm">
                <Crosshair size={12} className="text-cy" />
                <span className="label text-ink">
                  <span className="text-cy tnum">{String(count).padStart(2, "0")}</span> / {stats.total} bays occupied
                </span>
              </div>
            </div>

            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <div className="rounded-[5px] border border-line bg-panel2 px-3 py-2.5">
                <div className="label text-muted">free bays</div>
                <div className="font-mono text-lg font-bold text-cy tnum">{stats.free}</div>
              </div>
              <div className="rounded-[5px] border border-line bg-panel2 px-3 py-2.5">
                <div className="label text-muted">mean conf</div>
                <div className="font-mono text-lg font-bold text-ink tnum">0.94</div>
              </div>
              <div className="rounded-[5px] border border-line bg-panel2 px-3 py-2.5">
                <div className="label text-muted">latency</div>
                <div className="font-mono text-lg font-bold text-ink tnum">8.4<span className="text-[11px] text-muted">ms</span></div>
              </div>
            </div>
          </div>

          <div className="absolute -right-3 -top-3 hidden items-center gap-2 rounded-[5px] border border-cy/40 bg-void/90 px-3 py-2 sm:flex">
            <ScanLine size={13} className="text-cy" />
            <span className="label text-cy">slot lattice locked</span>
          </div>
        </div>
      </div>
    </section>
  );
}
