import { Github, ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-panel">
      <div className="mx-auto max-w-[1400px] px-5 py-12 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-[5px] border border-cy/45 bg-cy/10">
                <span className="block h-3 w-3 border-2 border-cy" />
              </span>
              <span className="font-mono text-[13px] font-bold tracking-[0.14em] text-ink">
                PARKING<span className="text-cy">_</span>VISION
              </span>
            </div>
            <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-muted">
              An end-to-end deep learning system for parking space detection — bay-level occupancy from a single overhead
              camera, running at the edge.
            </p>
            <div className="mt-5 flex items-center gap-2 text-cy">
              <ShieldCheck size={14} />
              <span className="label text-muted">privacy — frames processed on-device, never uploaded</span>
            </div>
          </div>

          <div>
            <div className="label text-cy">stack</div>
            <ul className="mt-4 space-y-2 font-mono text-[12px] text-muted">
              <li>PyTorch 2.3 · Ultralytics YOLOv8</li>
              <li>OpenCV 4.10 · supervision</li>
              <li>TensorRT 8.6 · ONNX Runtime</li>
              <li>FastAPI · Redis · TimescaleDB</li>
              <li>React + Vite console</li>
            </ul>
          </div>

          <div>
            <div className="label text-cy">references</div>
            <ul className="mt-4 space-y-2 text-[13px] leading-relaxed text-muted">
              <li>PKLot — Federal University of Paraná, 2015</li>
              <li>CNRPark-EXT — University of Pisa, 2017</li>
              <li>YOLOv8 — Ultralytics, 2023</li>
              <li>
                <a
                  href="https://github.com/ultralytics/ultralytics"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-cy transition-opacity hover:opacity-70"
                >
                  <Github size={12} /> training code
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="label text-muted/60">© 2025 parking-vision · academic project build</p>
          <p className="label text-muted/60">
            demo overlay is illustrative — live inference runs on the exported TensorRT engine
          </p>
        </div>
      </div>
    </footer>
  );
}
