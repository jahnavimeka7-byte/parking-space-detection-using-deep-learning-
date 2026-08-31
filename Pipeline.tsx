import { ScanLine, Grid2x2, Boxes, Cpu, Crosshair, SlidersHorizontal, BarChart3, Database } from "lucide-react";

const STEPS = [
  {
    icon: ScanLine,
    n: "01",
    k: "Capture",
    d: "RTSP/ONVIF stream from a pole-mounted 1080p camera, decoded with hardware acceleration and frame-sampled at 5 Hz.",
  },
  {
    icon: Grid2x2,
    n: "02",
    k: "Undistort + perspective",
    d: "Camera matrix from a chessboard calibration removes barrel distortion; a homography rectifies the lot to a metric top-down plane.",
  },
  {
    icon: Boxes,
    n: "03",
    k: "Slot lattice",
    d: "Semantic segmentation splits road surface from bay surface; connected components on the painted lines produce one polygon per bay.",
  },
  {
    icon: Cpu,
    n: "04",
    k: "Inference",
    d: "YOLOv8n at 640×640, letterboxed, TensorRT FP16 — 8.4 ms per frame on the Orin Nano, batch 1.",
  },
  {
    icon: Crosshair,
    n: "05",
    k: "Bay classification",
    d: "Car detections are matched to bay polygons by mask IoU; a bay is occupied when IoU > 0.35, else free.",
  },
  {
    icon: SlidersHorizontal,
    n: "06",
    k: "Temporal smoothing",
    d: "A 5-frame median filter plus hysteresis kills flicker from passing shadows and prevents rapid free/occupied toggling.",
  },
  {
    icon: BarChart3,
    n: "07",
    k: "Aggregate",
    d: "Occupancy counts, dwell time and bay-level history are pushed to Redis and rolled up per lot every 60 s.",
  },
  {
    icon: Database,
    n: "08",
    k: "Serve",
    d: "REST + WebSocket API for the guidance displays, plus an operator console and a nightly drift report.",
  },
];

export default function Pipeline() {
  return (
    <section id="pipeline" className="relative overflow-hidden border-t border-line bg-void py-20 sm:py-24">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-40" />
      <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <div className="label text-cy">04 — system design</div>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-[40px]">From photons to occupancy</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Detection alone is not a parking system. These are the eight stages between a raw camera frame and a guidance
            display telling a driver where to park.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div
              key={s.n}
              className="group relative rounded-[8px] border border-line bg-panel p-5 transition-colors hover:border-cy/45"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-9 w-9 place-items-center rounded-[6px] border border-cy/35 bg-cy/[0.08] text-cy">
                  <s.icon size={16} />
                </span>
                <span className="font-mono text-2xl font-bold text-line2 transition-colors group-hover:text-cy/35">
                  {s.n}
                </span>
              </div>
              <h3 className="mt-4 text-[15px] font-semibold text-ink">{s.k}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{s.d}</p>
              <div className="absolute inset-x-5 bottom-0 h-px bg-gradient-to-r from-cy/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3 rounded-[8px] border border-line bg-panel px-5 py-4">
          {[
            { k: "end-to-end latency", v: "42 ms" },
            { k: "bays per frame", v: "up to 420" },
            { k: "power draw", v: "15 W" },
            { k: "uptime", v: "99.7%" },
          ].map((s) => (
            <div key={s.k} className="flex items-baseline gap-2.5">
              <span className="font-mono text-lg font-bold text-cy tnum">{s.v}</span>
              <span className="label text-muted">{s.k}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
