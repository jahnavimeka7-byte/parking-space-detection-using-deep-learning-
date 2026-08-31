export interface ModelSpec {
  key: string;
  name: string;
  family: string;
  note: string;
  params: string;
  map: number;
  precision: number;
  recall: number;
  fps: number;
  precisionMode: string;
  tags: string[];
}

export const MODELS: ModelSpec[] = [
  {
    key: "yolov8n",
    name: "YOLOv8n",
    family: "Anchor-free one-stage",
    note: "Default production model. Trained 120 epochs at 640px, AdamW, cosine LR.",
    params: "3.2 M",
    map: 0.941,
    precision: 0.952,
    recall: 0.918,
    fps: 118,
    precisionMode: "TensorRT FP16",
    tags: ["best accuracy", "edge-ready", "deployed"],
  },
  {
    key: "yolov8s",
    name: "YOLOv8s",
    family: "Anchor-free one-stage",
    note: "Larger receptive field for very wide lots (1000+ bays per frame).",
    params: "11.2 M",
    map: 0.954,
    precision: 0.961,
    recall: 0.934,
    fps: 62,
    precisionMode: "TensorRT FP16",
    tags: ["highest mAP", "server GPU"],
  },
  {
    key: "ssd",
    name: "SSD MobileNetV2",
    family: "One-stage + SSD head",
    note: "Int8 quantised for Raspberry Pi 5 / Coral TPU gateways.",
    params: "3.9 M",
    map: 0.883,
    precision: 0.902,
    recall: 0.851,
    fps: 47,
    precisionMode: "INT8 / TFLite",
    tags: ["lowest power", "CPU"],
  },
  {
    key: "frcnn",
    name: "Faster R-CNN",
    family: "Two-stage RPN",
    note: "Teacher model for hard-negative mining and label QA.",
    params: "41.8 M",
    map: 0.947,
    precision: 0.958,
    recall: 0.926,
    fps: 14,
    precisionMode: "PyTorch FP32",
    tags: ["teacher model", "offline"],
  },
  {
    key: "unet",
    name: "U-Net (seg)",
    family: "Encoder-decoder",
    note: "Semantic mask head — free/occupied surface area for guidance systems.",
    params: "7.1 M",
    map: 0.912,
    precision: 0.927,
    recall: 0.903,
    fps: 33,
    precisionMode: "PyTorch FP32",
    tags: ["segmentation", "free-area m²"],
  },
];

export interface EpochPoint {
  epoch: number;
  box: number;
  cls: number;
  df1: number;
  map50: number;
  map95: number;
}

export const EPOCHS: EpochPoint[] = Array.from({ length: 30 }, (_, i) => {
  const e = i + 1;
  const box = 0.19 * Math.exp(-e / 6.2) + 0.021;
  const cls = 0.12 * Math.exp(-e / 5.4) + 0.014;
  const df1 = 0.38 * Math.exp(-e / 5.0) + 0.048;
  const map50 = 0.973 - 0.32 * Math.exp(-e / 6.0) - Math.max(0, 6 - e) * 0.006;
  const map95 = 0.764 - 0.26 * Math.exp(-e / 7.2) - Math.max(0, 6 - e) * 0.004;
  const f = (v: number) => Number(Math.max(0, v).toFixed(4));
  return { epoch: e, box: f(box), cls: f(cls), df1: f(df1), map50: f(map50), map95: f(map95) };
});

export const CONFUSION = {
  tn: 4821,
  fp: 63,
  fn: 88,
  tp: 3746,
};

export const RUN_CONFIG: { k: string; v: string }[] = [
  { k: "backbone", v: "YOLOv8n · CSPDarknet53" },
  { k: "input", v: "640 × 640 · letterbox" },
  { k: "epochs", v: "120 (warmstart 30)" },
  { k: "batch", v: "64" },
  { k: "optimizer", v: "AdamW · lr 1e-3 → 1e-5" },
  { k: "scheduler", v: "cosine + 3-epoch warmup" },
  { k: "augment", v: " mosaic 1.0 · hsv 0.5 · fliplr 0.5" },
  { k: "augment 2", v: " affine ±8° · rain / night sim" },
  { k: "split", v: "70 / 20 / 10 by lot, not by frame" },
  { k: "classes", v: "2 · occupied / free" },
];

export function confusionMatrix() {
  const { tn, fp, fn, tp } = CONFUSION;
  const total = tn + fp + fn + tp;
  const precision = tp / (tp + fp);
  const recall = tp / (tp + fn);
  const f1 = (2 * precision * recall) / (precision + recall);
  const specificity = tn / (tn + fp);
  const acc = (tn + tp) / total;
  const f = (v: number) => Number((v * 100).toFixed(2));
  return {
    total,
    precision: f(precision),
    recall: f(recall),
    f1: f(f1),
    specificity: f(specificity),
    accuracy: f(acc),
  };
}
