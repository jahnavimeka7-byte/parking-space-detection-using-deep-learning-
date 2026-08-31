import { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";
import { MODELS } from "../lib/metrics";
import { ChevronDown, Cpu } from "lucide-react";

const tipStyle = {
  contentStyle: {
    background: "#0c111b",
    border: "1px solid #1f2b3d",
    borderRadius: 6,
    fontFamily: "JetBrains Mono, monospace",
    fontSize: 11,
  },
  labelStyle: { color: "#8496ad", fontSize: 10, letterSpacing: "0.14em" },
  itemStyle: { color: "#e6edf5" },
  cursor: { fill: "rgba(46,230,214,0.06)" },
};

export default function ModelZoo() {
  const [open, setOpen] = useState("yolov8n");
  const chart = MODELS.map((m) => ({ name: m.name.replace(" MobileNetV2", ""), map: m.map * 100, fps: m.fps }));

  return (
    <section id="models" className="border-t border-line bg-void py-20 sm:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="label text-cy">02 — architecture study</div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-[40px]">Model zoo & benchmarks</h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
              Five candidate architectures trained on the same 8,718-frame corpus, validated on held-out lots. Select a row
              to inspect its profile.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-[5px] border border-line bg-panel px-3 py-2">
            <Cpu size={13} className="text-cy" />
            <span className="label text-muted">Jetson Orin Nano 8 GB · FP16 · batch 1</span>
          </div>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
          <div className="overflow-hidden rounded-[8px] border border-line bg-panel">
            <div className="grid grid-cols-[1.4fr_repeat(4,minmax(0,1fr))] gap-2 border-b border-line px-4 py-3">
              {['model', 'params', 'mAP@0.5', 'F1', 'fps'].map((h) => (
                <div key={h} className={`label text-muted ${h !== 'model' ? 'text-right' : ''}`}>{h}</div>
              ))}
            </div>
            {MODELS.map((m) => {
              const isOpen = open === m.key;
              const f1 = (2 * m.precision * m.recall) / (m.precision + m.recall);
              return (
                <div key={m.key} className="border-b border-line/60 last:border-0">
                  <button
                    onClick={() => setOpen(isOpen ? "" : m.key)}
                    className={`grid w-full grid-cols-[1.4fr_repeat(4,minmax(0,1fr))] items-center gap-2 px-4 py-3.5 text-left transition-colors ${
                      isOpen ? "bg-cy/[0.05]" : "hover:bg-panel2"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <ChevronDown
                        size={13}
                        className={`shrink-0 text-muted transition-transform ${isOpen ? "rotate-180 text-cy" : ""}`}
                      />
                      <div>
                        <div className={`font-mono text-[13px] font-bold ${isOpen ? "text-cy" : "text-ink"}`}>
                          {m.name}
                        </div>
                        <div className="label mt-0.5 text-muted/70">{m.family}</div>
                      </div>
                    </div>
                    <div className="text-right font-mono text-[12px] text-muted tnum">{m.params}</div>
                    <div className="text-right font-mono text-[13px] font-bold text-ink tnum">
                      {(m.map * 100).toFixed(1)}
                    </div>
                    <div className="text-right font-mono text-[13px] text-ink tnum">{f1.toFixed(3)}</div>
                    <div className="text-right font-mono text-[13px] text-cy tnum">{m.fps}</div>
                  </button>
                  {isOpen && (
                    <div className="border-t border-line/60 bg-void/60 px-4 py-4">
                      <p className="max-w-2xl text-[13px] leading-relaxed text-muted">{m.note}</p>
                      <div className="mt-4 grid gap-4 sm:grid-cols-3">
                        {[
                          { k: "precision", v: m.precision, c: "bg-cy" },
                          { k: "recall", v: m.recall, c: "bg-amb" },
                          { k: "mAP@0.5", v: m.map, c: "bg-cy2" },
                        ].map((b) => (
                          <div key={b.k}>
                            <div className="flex items-baseline justify-between">
                              <span className="label text-muted">{b.k}</span>
                              <span className="font-mono text-[12px] text-ink tnum">{(b.v * 100).toFixed(1)}%</span>
                            </div>
                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                              <div className={`bar-fill h-full ${b.c}`} style={{ width: `${b.v * 100}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="label rounded-full border border-line bg-panel px-2.5 py-1 text-muted">
                          {m.precisionMode}
                        </span>
                        {m.tags.map((t) => (
                          <span
                            key={t}
                            className="label rounded-full border border-cy/35 bg-cy/[0.07] px-2.5 py-1 text-cy"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="rounded-[8px] border border-line bg-panel p-5">
            <div className="label text-muted">accuracy vs throughput — held-out lots</div>
            <div className="mt-5 h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart} margin={{ top: 4, right: 4, bottom: 4, left: -18 }} barGap={4}>
                  <CartesianGrid stroke="#1f2b3d" strokeDasharray="2 4" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#8496ad", fontSize: 10, fontFamily: "JetBrains Mono" }}
                    axisLine={{ stroke: "#1f2b3d" }}
                    tickLine={false}
                    interval={0}
                  />
                  <YAxis
                    yAxisId="l"
                    domain={[80, 100]}
                    tick={{ fill: "#8496ad", fontSize: 10, fontFamily: "JetBrains Mono" }}
                    axisLine={false}
                    tickLine={false}
                    width={40}
                  />
                  <YAxis
                    yAxisId="r"
                    orientation="right"
                    domain={[0, 140]}
                    tick={{ fill: "#8496ad", fontSize: 10, fontFamily: "JetBrains Mono" }}
                    axisLine={false}
                    tickLine={false}
                    width={38}
                  />
                  <Tooltip {...tipStyle} />
                  <Bar yAxisId="l" dataKey="map" name="mAP@0.5 (%)" radius={[2, 2, 0, 0]} maxBarSize={26}>
                    {chart.map((_, i) => (
                      <Cell key={i} fill={i === 0 ? "#2ee6d6" : "#1d6f6a"} />
                    ))}
                  </Bar>
                  <Bar yAxisId="r" dataKey="fps" name="FPS" radius={[2, 2, 0, 0]} maxBarSize={26}>
                    {chart.map((_, i) => (
                      <Cell key={i} fill={i === 0 ? "#ffb020" : "#6b5220"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex flex-wrap gap-4 border-t border-line pt-4">
              <span className="flex items-center gap-2 label text-muted">
                <span className="h-2.5 w-2.5 bg-cy" /> mAP@0.5 (%)
              </span>
              <span className="flex items-center gap-2 label text-muted">
                <span className="h-2.5 w-2.5 bg-amb" /> throughput (fps)
              </span>
            </div>
            <p className="mt-4 text-[12px] leading-relaxed text-muted/80">
              Highlighted bars mark the shipped configuration. Throughput measured at 640×640, batch 1, TensorRT 8.6 FP16,
              Orin Nano 8 GB power mode MAXN.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
