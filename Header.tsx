import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const NAV = [
  { id: "demo", label: "Live demo" },
  { id: "models", label: "Models" },
  { id: "training", label: "Training" },
  { id: "pipeline", label: "Pipeline" },
  { id: "datasets", label: "Datasets" },
  { id: "deploy", label: "Deploy" },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        scrolled ? "border-line bg-void/92 backdrop-blur-md" : "border-transparent bg-void/45 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-[62px] max-w-[1400px] items-center gap-6 px-5 sm:px-8">
        <button onClick={() => go("top")} className="flex items-center gap-2.5" aria-label="Parking Vision home">
          <span className="grid h-7 w-7 place-items-center rounded-[5px] border border-cy/45 bg-cy/10">
            <span className="block h-3 w-3 border-2 border-cy" />
          </span>
          <span className="flex items-baseline gap-2">
            <span className="font-mono text-[13px] font-bold tracking-[0.14em] text-ink">
              PARKING<span className="text-cy">_</span>VISION
            </span>
            <span className="label hidden text-muted/70 md:inline">v1.4.0</span>
          </span>
        </button>

        <nav className="ml-auto hidden items-center gap-6 lg:flex">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => go(n.id)}
              className="label text-muted transition-colors hover:text-cy"
            >
              {n.label}
            </button>
          ))}
        </nav>

        <button
          onClick={() => go("deploy")}
          className="ml-auto hidden shrink-0 items-center gap-2 rounded-[5px] border border-cy/45 bg-cy/10 px-3.5 py-2 font-mono text-[11px] font-bold tracking-[0.14em] text-cy transition-colors hover:bg-cy hover:text-void lg:ml-0 lg:flex"
        >
          RUN_INFERENCE
        </button>

        <button
          onClick={() => setOpen((o) => !o)}
          className="ml-auto grid h-9 w-9 place-items-center rounded-[5px] border border-line text-muted lg:hidden"
          aria-label="Toggle navigation"
        >
          {open ? <X size={16} /> : <Menu size={16} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-void/98 px-5 py-3 lg:hidden">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => go(n.id)}
              className="label block w-full border-b border-line/60 py-3 text-left text-muted last:border-0"
            >
              {n.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
