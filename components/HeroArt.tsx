import { Badge } from "@/components/ui";

export function HeroArt() {
  return (
    <div className="hero-art min-h-[290px] sm:min-h-[380px] lg:min-h-[430px] w-full flex flex-col justify-between p-5 sm:p-7">
      <div className="wave-field" aria-hidden="true" />

      {/* Subtle architectural grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 border border-line-dark/40 rounded-card"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-px bg-line-dark/30"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 top-1/2 h-px bg-line-dark/30"
      />

      {/* Top Tag */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-muted-light">
          01 // PROFILE → GAP → PLAN
        </span>
        <Badge variant="tangerine">Evidence-Led</Badge>
      </div>

      {/* Monumental Editorial Display Rhythm */}
      <div className="relative z-10 my-6 text-center select-none">
        <p className="font-oswald text-xs sm:text-sm font-semibold uppercase tracking-[0.28em] text-cotton mb-2">
          BRIDGE THE GAP
        </p>
        <div className="hero-stamp text-[3.35rem] sm:text-[4.6rem] lg:text-[5.25rem]">
          ONE
          <br />
          <span className="text-tangerine">STEP</span>
          <br />
          AT A
          <br />
          <span className="text-tangerine">TIME</span>
        </div>
      </div>

      {/* Bottom Caption */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-line-dark pt-3">
        <span className="font-mono text-[10px] tracking-[0.17em] uppercase text-muted-light">
          SKILLBRIDGE / DETERMINISTIC ENGINE
        </span>
        <span className="font-mono text-[10px] text-cotton">
          8 ROLES · 42 SKILLS
        </span>
      </div>
    </div>
  );
}
