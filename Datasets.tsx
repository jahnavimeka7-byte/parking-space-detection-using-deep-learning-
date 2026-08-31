import { Camera, Car, Layers } from "lucide-react";

const SETS = [
  {
    img: "/images/lot-day.jpg",
    icon: Car,
    name: "PKLot",
    origin: "Federal University of Paraná (2015)",
    stats: [
      { k: "lots", v: "12" },
      { k: "frames", v: "12,417" },
      { k: "bays", v: "445,910" },
      { k: "weather", v: "sunny / cloudy / night" },
    ],
    note: "Overhead stereo captures of PUC-PR car parks across a full year. Bay polygons supplied per frame — the reference benchmark for slot-level occupancy.",
    tag: "train + val",
  },
  {
    img: "/images/lot-roof.jpg",
    icon: Layers,
    name: "CNRPark-EXT",
    origin: "University of Pisa (2017)",
    stats: [
      { k: "lots", v: "9" },
      { k: "frames", v: "12,543" },
      { k: "cars", v: "247,444" },
      { k: "cams", v: "4 vantage points" },
    ],
    note: "Strong viewpoint and illumination diversity; used to regularise the model against tilted cameras and partial bay occlusion.",
    tag: "train",
  },
  {
    img: "/images/lot-night.jpg",
    icon: Camera,
    name: "Site capture — night set",
    origin: "Own corpus (2024)",
    stats: [
      { k: "lots", v: "48 sites" },
      { k: "frames", v: "8,718" },
      { k: "labelled", v: "100% bay-level" },
      { k: "split", v: "70 / 20 / 10" },
    ],
    note: "Rain, sodium lighting, glare and snow-damaged markings. Labelled in CVAT with a two-pass review and 5% double-annotation audit.",
    tag: "train + val + test",
  },
];

export default function Datasets() {
  return (
    <section id="datasets" className="border-t border-line bg-panel py-20 sm:py-24">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <div className="label text-cy">05 — data</div>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-[40px]">Datasets & annotation</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Occupancy is a dense, spatially-labelled problem: every bay in every frame needs a polygon and a state. Splits are
            made per lot, never per frame, so consecutive near-identical images cannot leak between train and test.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {SETS.map((s) => (
            <article
              key={s.name}
              className="group overflow-hidden rounded-[8px] border border-line bg-void transition-colors hover:border-cy/40"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-black">
                <img
                  src={s.img}
                  alt={s.name}
                  className="h-full w-full object-cover opacity-85 transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-void via-void/25 to-transparent" />
                <div className="absolute left-3 top-3 flex items-center gap-2 rounded-[4px] border border-cy/40 bg-void/85 px-2.5 py-1.5 backdrop-blur-sm">
                  <s.icon size={12} className="text-cy" />
                  <span className="label text-cy">{s.tag}</span>
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-mono text-[15px] font-bold text-ink">{s.name}</h3>
                <div className="label mt-1 text-muted/70">{s.origin}</div>
                <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[5px] border border-line bg-line">
                  {s.stats.map((st) => (
                    <div key={st.k} className="bg-void px-3 py-2.5">
                      <dt className="label text-muted/70">{st.k}</dt>
                      <dd className="mt-0.5 font-mono text-[13px] font-bold text-ink tnum">{st.v}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 text-[13px] leading-relaxed text-muted">{s.note}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-6 grid gap-4 rounded-[8px] border border-line bg-void p-5 sm:grid-cols-3">
          {[
            { k: "format", v: "polygon per bay · state {occ, free} · COCO + YOLO-OBB" },
            { k: "label tool", v: "CVAT · 3 annotators · 5% double-audited" },
            { k: "quality gate", v: "inter-annotator IoU ≥ 0.88 before merge" },
          ].map((x) => (
            <div key={x.k}>
              <div className="label text-cy">{x.k}</div>
              <div className="mt-1.5 font-mono text-[12px] leading-relaxed text-muted">{x.v}</div>
            </div>
          ))}
        </div>

        <p className="mt-4 text-[12px] leading-relaxed text-muted/70">
          PKLot and CNRPark-EXT are public academic benchmarks and are cited as such; the night set is the project's own
          capture corpus. Images on this page illustrate the capture conditions the model is trained to survive.
        </p>
      </div>
    </section>
  );
}
