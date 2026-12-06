import Link from "next/link";
import { BrandWordmark } from "./Header";

export function Footer() {
  return (
    <footer
      role="contentinfo"
      className="relative z-20 w-full max-w-[1180px] mx-auto px-3 sm:px-6 mt-14 pt-12 sm:pt-16 pb-10 border-t border-line-dark text-muted-light"
    >
      <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr] gap-8 sm:gap-12 mb-10">
        <div className="max-w-[380px]">
          <BrandWordmark />
          <p className="mt-3 text-base font-semibold text-linen">
            Evidence-led skill gap &amp; roadmap planning.
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-muted-light">
            Benchmark your current skills against transparent role
            requirements and follow a realistic weekly schedule.
          </p>
        </div>

        <div>
          <h3 className="font-sans text-xs font-bold uppercase tracking-[0.08em] text-linen mb-4">
            Workspace
          </h3>
          <ul className="space-y-2.5 text-[13px]">
            <li>
              <Link
                href="/"
                className="hover:text-tangerine transition-colors duration-150"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/profile"
                className="hover:text-tangerine transition-colors duration-150"
              >
                Profile Stepper
              </Link>
            </li>
            <li>
              <Link
                href="/roles"
                className="hover:text-tangerine transition-colors duration-150"
              >
                Role Suggestions
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-xs font-bold uppercase tracking-[0.08em] text-linen mb-4">
            Principles
          </h3>
          <ul className="space-y-2.5 text-[13px]">
            <li>Deterministic gap scoring</li>
            <li>Zero fabricated URLs</li>
            <li>Local-first storage only</li>
          </ul>
        </div>
      </div>

      <div className="pt-6 border-t border-line-dark flex flex-col gap-2">
        <p className="text-xs leading-relaxed text-muted-light max-w-[820px]">
          AI-generated guidance. Verify with mentors and official sources. Not a
          guarantee of jobs or outcomes.
        </p>
        <span className="text-xs text-muted-dark">
          © 2026 SkillBridge · Built with Next.js App Router &amp; Gemini.
        </span>
      </div>
    </footer>
  );
}
