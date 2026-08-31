import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { EPOCHS, CONFUSION, RUN_CONFIG, confusionMatrix } from "../lib/metrics";
import { Camera, RefreshCcw, Sun } from "lucide-react";

const m = confusionMatrix();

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
};

type Tab = "curves" | "matrix" | "config";

export default function Training() {
  const [tab, setTab] = useState<Tab>("curves");

  const cells = [
    { k: "TN", v: CONFUSION.tn, d: "free → free", c: "border-cy/50 bg-cy/[0.13] text-cy" },
    { k: "FP", v: CONFUSION.fp, d: "free → occupied", c: "border-amb/50 bg-amb/[0.12] text-amb" },
    { k: "FN", v: CONFUSION.fn, d: "occupied → free", c: "border-amb/50 bg-amb/[0.12] text-amb" },
    { k: "TP", v: CONFUSION.tp, d: "occupied → occupied", c: "border-cy/50 bg-cy/[0.13] text-cy" },
  ];

  return (
    <section id="training" className="border-t border-line bg-panel py-20 sm:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="label text-cy">03 — training run</div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-[40px]">run_0142 · 120 epochs</h2>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
              Every metric below comes from the validation split — 20% of lots, never seen during training. Lot-level splits
              prevent the classic leak of near-identical consecutive frames.
            </p>
          </div>
          <div className="flex rounded-[5px] border border-line bg-void p-0.5">
            {([
              { id: "curves", label: "curves" },
              { id: "matrix", label: "confusion" },
              { id: "config", label: "config" },
            ] as { id: Tab; label: string }[]).map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`label rounded-[3px] px-3 py-2 transition-colors ${
                  tab === t.id ? "bg-cy text-void" : "text-muted hover:text-ink"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <div className="rounded-[8px] border border-line bg-void p-5">
            {tab === "curves" && (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { k: "mAP@0.5", v: "94.1%", c: "text-cy" },
                    { k: "mAP@0.5:0.95", v: "76.4%", c: "text-ink" },
                    { k: "final box loss", v: "0.021", c: "text-ink" },
                    { k: "epochs", v: "120", c: "text-muted" },
                  ].map((s) => (
                    <div key={s.k} className="rounded-[6px] border border-line bg-panel px-3.5 py-3">
                      <div className="label text-muted">{s.k}</div>
                      <div className={`mt-1 font-mono text-xl font-bold tnum ${s.c}`}>{s.v}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={EPOCHS} margin={{ top: 8, right: 8, bottom: 4, left: -14 }}>
                      <CartesianGrid stroke="#1f2b3d" strokeDasharray="2 4" vertical={false} />
                      <XAxis
                        dataKey="epoch"
                        tick={{ fill: "#8496ad", fontSize: 10, fontFamily: "JetBrains Mono" }}
                        axisLine={{ stroke: "#1f2b3d" }}
                        tickLine={false}
                      />
                      <YAxis
                        yAxisId="l"
                        domain={[0, 0.24]}
                        tick={{ fill: "#8496ad", fontSize: 10, fontFamily: "JetBrains Mono" }}
                        axisLine={false}
                        tickLine={false}
                        width={44}
                      />
                      <YAxis
                        yAxisId="r"
                        orientation="right"
                        domain={[0.4, 1]}
                        tick={{ fill: "#8496ad", fontSize: 10, fontFamily: "JetBrains Mono" }}
                        axisLine={false}
                        tickLine={false}
                        width={44}
                      />
                      <Tooltip {...tipStyle} />
                      <Legend
                        wrapperStyle={{
                          fontFamily: "JetBrains Mono, monospace",
                          fontSize: 10,
                          letterSpacing: "0.12em",
                          color: "#8496ad",
                          paddingTop: 10,
                        }}
                      />
                      <Line yAxisId="l" type="monotone" dataKey="box" name="box loss" stroke="#ff5d5d" strokeWidth={2} dot={false} />
                      <Line yAxisId="l" type="monotone" dataKey="cls" name="cls loss" stroke="#ffb020" strokeWidth={2} dot={false} />
                      <Line yAxisId="l" type="monotone" dataKey="df1" name="dfl loss" stroke="#8496ad" strokeWidth={1.5} dot={false} strokeDasharray="4 3" />
                      <Line yAxisId="r" type="monotone" dataKey="map50" name="mAP@0.5" stroke="#2ee6d6" strokeWidth={2.5} dot={false} />
                      <Line yAxisId="r" type="monotone" dataKey="map95" name="mAP@0.5:0.95" stroke="#7ef5e9" strokeWidth={1.5} dot={false} strokeDasharray="4 3" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-3 flex items-center gap-2 border-t border-line pt-3 label text-muted/70">
                  <RefreshCcw size={11} /> left axis — losses · right axis — mAP
                </div>
              </>
            )}

            {tab === "matrix" && (
              <>
                <div className="label text-muted">confusion matrix · 8,718 bays · val split</div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  {cells.map((c) => (
                    <div key={c.k} className={`rounded-[6px] border px-4 py-5 ${c.c}`}>
                      <div className="label opacity-70">{c.k}</div>
                      <div className="mt-1 font-mono text-3xl font-bold tnum">{c.v.toLocaleString()}</div>
                      <div className="label mt-1.5 opacity-70">{c.d}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-2 label text-muted/70">
                  <span className="h-2 w-2 bg-cy/60" /> correct ·
                  <span className="h-2 w-2 bg-amb/60" /> misclassified · rows = ground truth
                </div>
              </>
            )}

            {tab === "config" && (
              <div>
                <div className="label text-muted">run configuration · yaml</div>
                <div className="mt-4 overflow-hidden rounded-[6px] border border-line">
                  {RUN_CONFIG.map((r, i) => (
                    <div
                      key={r.k}
                      className={`grid grid-cols-[130px_1fr] gap-3 px-4 py-2.5 ${
                        i % 2 ? "bg-panel/60" : "bg-void"
                      }`}
                    >
                      <span className="font-mono text-[11px] text-cy/80">{r.k}:</span>
                      <span className="font-mono text-[11px] text-ink">{r.v}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-5">
            <div className="rounded-[8px] border border-line bg-void p-5">
              <div className="label text-muted">validation scorecard</div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {[
                  { k: "precision", v: `${m.precision}%`, c: "text-cy" },
                  { k: "recall", v: `${m.recall}%`, c: "text-amb" },
                  { k: "F1 score", v: `${m.f1}%`, c: "text-ink" },
                  { k: "specificity", v: `${m.specificity}%`, c: "text-ink" },
                  { k: "accuracy", v: `${m.accuracy}%`, c: "text-cy2" },
                  { k: "bay errors", v: "151", c: "text-red" },
                ].map((s) => (
                  <div key={s.k} className="rounded-[6px] border border-line bg-panel px-3.5 py-3">
                    <div className="label text-muted">{s.k}</div>
                    <div className={`mt-1 font-mono text-xl font-bold tnum ${s.c}`}>{s.v}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[8px] border border-line bg-void p-5">
              <div className="label text-muted">hard conditions</div>
              <div className="mt-4 space-y-3">
                {[
                  { icon: Sun, k: "midday glare", v: "89.4%", w: 89 },
                  { icon: RefreshCcw, k: "rain / wet asphalt", v: "91.7%", w: 92 },
                  { icon: Camera, k: "night sodium light", v: "86.2%", w: 86 },
                ].map((h) => (
                  <div key={h.k}>
                    <div className="flex items-center gap-2">
                      <h.icon size={13} className="text-cy" />
                      <span className="label text-muted">{h.k}</span>
                      <span className="ml-auto font-mono text-[12px] text-ink tnum">{h.v}</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
                      <div className="bar-fill h-full bg-gradient-to-r from-cy/50 to-cy" style={{ width: `${h.w}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 border-t border-line pt-3 text-[12px] leading-relaxed text-muted/80">
                Night frames remain the dominant error source — mitigated with synthetic rain and exposure jitter during
                augmentation, plus 1,200 extra night captures added in run_0143.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
