"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Compass,
  Layers,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { HeroArt } from "@/components/HeroArt";
import { Badge, Button, Card, Container, Section } from "@/components/ui";
import { getRoles } from "@/lib/data";
import { activateDemoMode } from "@/lib/demo";
import { useSkillBridgeStore } from "@/lib/useSkillBridgeStore";

const STEPS = [
  {
    index: "01 //",
    title: "Map Your Starting Point",
    body: "Pick your focus areas, log what you already know (or start as a complete beginner), and set a realistic weekly study schedule.",
  },
  {
    index: "02 //",
    title: "Compare Grounded Roles",
    body: "See 3 tailored role matches chosen strictly from our 8 supplied career roles, paired with deterministic readiness percentages.",
  },
  {
    index: "03 //",
    title: "Follow a Weekly Plan",
    body: "Inspect every skill gap and generate a week-by-week roadmap with capped hours, portfolio builds, and search-based study prompts.",
  },
];

const GROUNDING_PILLARS = [
  {
    icon: ShieldCheck,
    eyebrow: "Catalog-locked",
    title: "8 Supplied Roles, Zero Made-Up Criteria",
    body: "Role requirements live in structured JSON data. Gemini matches you to verified roles and never invents job requirements or salary promises.",
  },
  {
    icon: Target,
    eyebrow: "Deterministic Math",
    title: "Code Computes Your Skill Gap",
    body: "Readiness percentages and missing/partial/have counts are calculated deterministically in TypeScript — never guessed by an AI prompt.",
  },
  {
    icon: Compass,
    eyebrow: "Search Prompts Only",
    title: "Zero Hallucinated URLs",
    body: "Every learning lead gives you a resource type and curated search keyword so you always verify from official docs and trusted sources.",
  },
];

export default function HomePage() {
  const router = useRouter();
  const store = useSkillBridgeStore();
  const roles = getRoles();

  const handleTryDemo = () => {
    activateDemoMode();
    router.push("/roles");
  };

  return (
    <div className="pb-16">
      {/* Hero Section */}
      <section className="pt-8 pb-12 sm:pt-12 sm:pb-16">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-10 lg:gap-12 items-center">
            <div className="space-y-6">
              <div className="inline-flex flex-wrap items-center gap-2">
                <Badge
                  variant="tangerine"
                  icon={<Sparkles className="h-3 w-3" />}
                >
                  Profile → Roles → Gap → Roadmap
                </Badge>
                {store.hydrated && store.profile && (
                  <Link
                    href={store.recommendResult ? "/roles" : "/profile"}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-cotton hover:text-tangerine transition-colors underline underline-offset-4"
                  >
                    Continue saved session
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                )}
              </div>

              <h1 className="font-display text-5xl sm:text-7xl lg:text-[78px] leading-[0.88] tracking-[0.015em] text-linen uppercase">
                Bridge Your Skills{" "}
                <span className="block text-tangerine">To Your Next Role</span>
              </h1>

              <p className="font-editorial italic text-2xl sm:text-[26px] text-cotton leading-snug max-w-xl">
                Honest career clarity for students and early builders — no hype,
                no invented links, just a concrete plan shaped around your week.
              </p>

              <p className="text-sm sm:text-base text-muted-light leading-relaxed max-w-xl">
                Log what you know in under two minutes. SkillBridge pairs AI
                role matching with deterministic skill-gap math to build a
                time-bound roadmap and portfolio projects that actually fit your
                hours.
              </p>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
                <Link href="/profile" className="w-full sm:w-auto">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full sm:w-auto"
                    icon={<ArrowRight className="h-4 w-4" />}
                  >
                    Start your profile
                  </Button>
                </Link>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={handleTryDemo}
                  className="w-full sm:w-auto"
                >
                  Try demo profile
                </Button>
              </div>
            </div>

            <HeroArt />
          </div>
        </Container>
      </section>

      {/* Contrast Linen 3-Step Strip */}
      <Section id="how-it-works">
        <Container>
          <Card variant="linen" padding="lg" className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-line-light pb-6">
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-muted-dark">
                  The 3-step flow
                </p>
                <h2 className="mt-2 font-display text-4xl sm:text-5xl leading-[0.9] text-ink uppercase">
                  From Guesswork To Weekly Execution
                </h2>
              </div>
              <p className="text-sm text-muted-dark max-w-sm leading-relaxed">
                Every stage keeps your existing data in local browser storage —
                no accounts, no lock-in, reset anytime.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STEPS.map((step) => (
                <div
                  key={step.index}
                  className="rounded-panel bg-cotton/70 border border-line-light p-5 space-y-3"
                >
                  <span className="inline-block rounded-pill bg-ink text-linen px-2.5 py-0.5 font-mono text-xs font-bold tracking-[0.16em]">
                    {step.index}
                  </span>
                  <h3 className="font-editorial text-2xl font-semibold text-ink leading-tight">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-dark leading-relaxed">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </Container>
      </Section>

      {/* Grounded by Design */}
      <Section
        eyebrow="Engineering guarantees"
        title="Grounded by design"
        description="Built to give students transparent guidance instead of vague AI promises."
      >
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {GROUNDING_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card
                  key={pillar.title}
                  variant="dark"
                  padding="md"
                  className="space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-tangerine">
                      {pillar.eyebrow}
                    </span>
                    <Icon
                      className="h-4 w-4 text-tangerine"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-editorial text-xl font-semibold text-linen leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-muted-light leading-relaxed">
                    {pillar.body}
                  </p>
                </Card>
              );
            })}
          </div>
        </Container>
      </Section>

      {/* 8 Supplied Roles Teaser */}
      <Section
        eyebrow="Role catalog"
        title="8 Grounded Career Paths"
        description="Preview the 8 entry-level tracks we measure against. Build your profile to rank your top 3 matches and inspect every requirement."
      >
        <Container>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {roles.map((role, idx) => (
              <Card
                key={role.id}
                variant="dark"
                padding="sm"
                hoverable
                className="flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-tangerine">
                      {`${String(idx + 1).padStart(2, "0")} //`}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-light">
                      <Layers className="h-3 w-3" aria-hidden="true" />
                      {role.requiredSkills.length} skills
                    </span>
                  </div>
                  <h3 className="font-display text-2xl leading-[0.95] text-linen uppercase">
                    {role.title}
                  </h3>
                  <p className="text-xs text-muted-light leading-relaxed">
                    {role.tagline}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-line-dark">
                  {role.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-pill bg-black-soft border border-line-dark px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-cotton"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Card>
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <Link href="/profile">
              <Button
                variant="primary"
                size="md"
                icon={<ArrowRight className="h-4 w-4" />}
              >
                Build your profile to find your fit
              </Button>
            </Link>
          </div>
        </Container>
      </Section>
    </div>
  );
}
