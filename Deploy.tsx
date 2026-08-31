import { Terminal } from "lucide-react";

const CODE = [
  { t: "# 1 — environment", c: "text-muted/60" },
  { t: "python -m venv .venv && source .venv/bin/activate", c: "text-ink" },
  { t: "pip install ultralytics supervision fastapi uvicorn", c: "text-ink" },
  { t: "", c: "text-ink" },
  { t: "# 2 — fine-tune on your lot", c: "text-muted/60" },
  { t: 'yolo detect train model=yolov8n.pt data=parking.yaml \\', c: "text-ink" },
  { t: "     imgsz=640 epochs=120 batch=64 device=0 name=run_0142", c: "text-ink" },
  { t: "", c: "text-ink" },
  { t: "# 3 — validate on the held-out lots", c: "text-muted/60" },
  { t: "yolo detect val model=runs/detect/run_0142/best.pt data=parking.yaml", c: "text-ink" },
  { t: "", c: "text-ink" },
  { t: "# 4 — export for the edge gateway", c: "text-muted/60" },
  { t: "yolo export model=best.pt format=engine half=True imgsz=640", c: "text-ink" },
  { t: "", c: "text-ink" },
  { t: "# 5 — serve the occupancy API", c: "text-muted/60" },
  { t: "uvicorn server:app --host 0.0.0.0 --port 8080", c: "text-ink" },
];

export default function Deploy() {
  return (
    <section id="deploy" className="border-t border-line bg-void py-20 sm:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <div className="label text-cy">06 — ship it</div>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-[40px]">Train, export, serve</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            The whole loop is five commands. Weights export straight to TensorRT for the gateway, and the FastAPI service
            exposes bay-level state over REST and WebSocket for guidance displays.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          <div className="overflow-hidden rounded-[8px] border border-line bg-panel">
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <Terminal size={13} className="text-cy" />
              <span className="label text-muted">parking-vision — bash</span>
              <span className="label ml-auto text-muted/60">ubuntu 22.04 · cuda 12.2</span>
            </div>
            <div className="overflow-x-auto p-5 font-mono text-[12.5px] leading-[1.85]">
              {CODE.map((l, i) => (
                <div key={i} className="whitespace-pre">
                  <span className="mr-4 inline-block w-5 select-none text-right text-line2">{i + 1}</span>
                  <span className={l.c}>{l.t || "\u00a0"}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div className="rounded-[8px] border border-line bg-panel p-5">
              <div className="label text-muted">inference endpoint</div>
              <div className="mt-4 space-y-3">
                {[
                  { m: "POST", p: "/v1/detect", d: "frame or video → bay states" },
                  { m: "GET", p: "/v1/lots/{id}/occupancy", d: "live counts + free bays" },
                  { m: "WS", p: "/v1/stream", d: "push updates at 5 Hz" },
                  { m: "GET", p: "/v1/bays/{id}/history", d: "dwell time series" },
                ].map((r) => (
                  <div key={r.p} className="rounded-[5px] border border-line bg-void px-3.5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`label rounded px-1.5 py-0.5 ${
                          r.m === "GET" ? "bg-cy/15 text-cy" : r.m === "WS" ? "bg-amb/15 text-amb" : "bg-cy/25 text-cy2"
                        }`}
                      >
                        {r.m}
                      </span>
                      <span className="font-mono text-[12px] text-ink">{r.p}</span>
                    </div>
                    <div className="label mt-1.5 text-muted/70">{r.d}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[8px] border border-cy/30 bg-cy/[0.05] p-5">
              <div className="label text-cy">edge target</div>
              <dl className="mt-3.5 space-y-2.5">
                {[
                  { k: "device", v: "Jetson Orin Nano 8 GB" },
                  { k: "runtime", v: "TensorRT 8.6 · FP16" },
                  { k: "latency", v: "8.4 ms / frame" },
                  { k: "power", v: "15 W (MAXN)" },
                  { k: "fallback", v: "SSD-MobileNet INT8 on CPU" },
                ].map((r) => (
                  <div key={r.k} className="flex items-baseline justify-between gap-4 border-b border-cy/15 pb-2 last:border-0 last:pb-0">
                    <dt className="label text-muted">{r.k}</dt>
                    <dd className="text-right font-mono text-[12px] text-ink">{r.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
