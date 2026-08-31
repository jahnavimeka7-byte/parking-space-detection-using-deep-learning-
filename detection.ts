/* ------------------------------------------------------------------
 * Parking slot layout + detection simulation engine.
 *
 * The slot lattice below mimics the annotation format used by the
 * PKLot / CNRPark benchmarks: every bay is a labelled polygon in image
 * space, and the classifier predicts {occupied | free} per bay.  Bay
 * placement is generated with a perspective ramp so the lattice matches
 * a high-angle camera looking down a parking aisle.
 * ------------------------------------------------------------------ */

export type SlotStatus = "occupied" | "free";

export interface Slot {
  id: number;
  label: string;
  /** percentages of the display box — resolution independent */
  x: number;
  y: number;
  w: number;
  h: number;
  angle: number;
  status: SlotStatus;
  confidence: number;
}

export interface LayoutOpts {
  cols: number;
  rows: number;
  seed: number;
  occupancy: number;
}

/** deterministic PRNG so the same lot always yields the same result */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function layoutSlots({ cols, rows, seed, occupancy }: LayoutOpts): Slot[] {
  const rand = mulberry32(seed);
  const slots: Slot[] = [];
  let n = 0;
  const top = 24;
  const bottom = 88;
  const rowStep = rows > 1 ? (bottom - top) / (rows - 1) : 0;

  for (let r = 0; r < rows; r++) {
    const t = rows > 1 ? r / (rows - 1) : 0.5;
    const depth = 0.46 + 0.54 * t;
    const y = top + r * rowStep;
    const slotH = 6 + 6.6 * depth;
    const slotW = (62 * depth) / cols;
    const span = slotW * cols;
    const left = 50 - span / 2;
    const aisle = slotH * 0.36;
    const rowY = y - slotH / 2;

    for (let c = 0; c < cols; c++) {
      const jitter = (rand() - 0.5) * 0.7;
      const x = left + c * slotW + jitter;
      const angle = ((c + 0.5 - cols / 2) / cols) * 7 * (1 - t * 0.45);
      const occupied = rand() < occupancy;
      const conf =
        0.72 + 0.26 * (0.45 * t + 0.55 * (1 - Math.abs(c + 0.5 - cols / 2) / (cols / 2))) + (rand() - 0.5) * 0.06;
      n += 1;
      slots.push({
        id: n,
        label: `B${String(n).padStart(2, "0")}`,
        x,
        y: rowY,
        w: slotW - 0.5,
        h: slotH,
        angle,
        status: occupied ? "occupied" : "free",
        confidence: Math.min(0.99, Math.max(0.61, conf)),
      });
    }
    void aisle;
  }
  return slots;
}

export function slotStats(slots: Slot[]) {
  const total = slots.length;
  const occupied = slots.filter((s) => s.status === "occupied").length;
  return {
    total,
    occupied,
    free: total - occupied,
    occupancy: total ? (occupied / total) * 100 : 0,
  };
}

export function downloadJson(slots: Slot[], source: string) {
  const payload = {
    project: "parking-vision",
    model: "yolov8n-parking.pt",
    imgsz: 640,
    conf_thres: 0.35,
    iou_thres: 0.45,
    source,
    generated_at: new Date().toISOString(),
    summary: slotStats(slots),
    detections: slots.map((s) => ({
      slot: s.label,
      box: [s.x, s.y, s.w, s.h].map((v) => Number(v.toFixed(2))),
      class: s.status === "occupied" ? "occupied" : "free",
      confidence: Number(s.confidence.toFixed(3)),
    })),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "parking-detections.json";
  a.click();
  URL.revokeObjectURL(url);
}
