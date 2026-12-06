"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Pencil,
  Sparkles,
} from "lucide-react";
import { LoadingState } from "@/components/LoadingState";
import { RoleCard } from "@/components/RoleCard";
import {
  Badge,
  Button,
  Card,
  Container,
  Meter,
} from "@/components/ui";
import { getRoleById, getRoles } from "@/lib/data";
import { computeGaps } from "@/lib/gap";
import { useSkillBridgeStore } from "@/lib/useSkillBridgeStore";

export default function RolesPage() {
  const store = useSkillBridgeStore();
  const [showAllRoles, setShowAllRoles] = useState(false);

  const allRoles = useMemo(() => getRoles(), []);

  const recommendedEntries = useMemo(() => {
    if (!store.profile || !store.recommendResult) return [];
    return store.recommendResult.recommendations
      .map((rec) => {
        const role = getRoleById(rec.roleId);
        if (!role) return null;
        const gapReport = computeGaps(
          store.profile!,
          role.id,
          store.recommendResult!.normalizedSkills
        );
        return { rec, role, gapReport };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [store.profile, store.recommendResult]);

  const allRoleReports = useMemo(() => {
    if (!store.profile) return [];
    const extraNormalized = store.recommendResult?.normalizedSkills ?? [];
    return allRoles
      .map((role) => computeGaps(store.profile!, role.id, extraNormalized))
      .sort((a, b) => b.readiness - a.readiness);
  }, [allRoles, store.profile, store.recommendResult]);

  if (!store.hydrated) {
    return (
      <div className="py-10 sm:py-14">
        <Container>
          <LoadingState mode="recommend" />
        </Container>
      </div>
    );
  }

  if (!store.profile) {
    return (
      <div className="py-14 sm:py-20">
        <Container size="narrow">
          <Card variant="dark" padding="lg" className="text-center space-y-5">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-panel bg-tangerine/15 border border-tangerine/40 text-tangerine">
              <Compass className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-tangerine">
                No profile saved yet
              </p>
              <h1 className="font-display text-4xl sm:text-5xl text-linen uppercase leading-[0.92]">
                Start Your Profile First
              </h1>
              <p className="text-sm text-muted-light max-w-md mx-auto leading-relaxed">
                Tell us your interests, existing skills, and weekly schedule so
                we can rank your top 3 grounded roles and compute readiness.
              </p>
            </div>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link href="/profile">
                <Button
                  variant="primary"
                  size="lg"
                  icon={<ArrowRight className="h-4 w-4" />}
                >
                  Build your profile
                </Button>
              </Link>
              <Link href="/">
                <Button variant="secondary" size="lg">
                  Back to home
                </Button>
              </Link>
            </div>
          </Card>
        </Container>
      </div>
    );
  }

  if (!store.recommendResult) {
    return (
      <div className="py-12 sm:py-16">
        <Container>
          <div className="space-y-8">
            <Card variant="dark" padding="lg" className="space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2">
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-tangerine">
                    Profile saved · AI match pending
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl text-linen uppercase leading-[0.92]">
                    Generate Your Top 3 Role Matches
                  </h1>
                  <p className="text-sm text-muted-light max-w-xl">
                    Your profile is saved locally. Open Step 3 of your profile
                    to run Gemini role recommendations, or inspect deterministic
                    skill gaps across all 8 roles below.
                  </p>
                </div>
                <Link href="/profile" className="shrink-0">
                  <Button
                    variant="primary"
                    size="md"
                    icon={<Sparkles className="h-4 w-4" />}
                  >
                    Open profile & recommend
                  </Button>
                </Link>
              </div>
            </Card>

            <div className="space-y-4">
              <h2 className="font-display text-3xl text-linen uppercase">
                All 8 Supplied Roles (Deterministic Preview)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {allRoleReports.map((report) => (
                  <Card
                    key={report.role.id}
                    variant="dark"
                    padding="md"
                    hoverable
                    className="flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <h3 className="font-display text-2xl text-linen uppercase leading-none">
                        {report.role.title}
                      </h3>
                      <Meter
                        value={report.readiness}
                        label="Estimated readiness (indicative)"
                        surface="dark"
                      />
                    </div>
                    <Link href={`/gap/${report.role.id}`}>
                      <Button variant="secondary" size="sm" className="w-full">
                        Inspect skill gap
                      </Button>
                    </Link>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="py-10 sm:py-14">
      <Container className="space-y-10">
        {/* Top Goal & Profile Summary */}
        <Card variant="dark" padding="lg" className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="tangerine">Top 3 Role Matches</Badge>
                {store.demoMode && <Badge variant="demo">Demo Mode</Badge>}
                {store.profile.name && (
                  <span className="font-mono text-xs text-cotton">
                    For {store.profile.name}
                  </span>
                )}
              </div>

              <h1 className="font-display text-4xl sm:text-6xl text-linen uppercase leading-[0.9]">
                Your Matched Career Paths
              </h1>

              <p className="font-editorial italic text-xl sm:text-2xl text-cotton leading-snug">
                &ldquo;{store.profile.goal}&rdquo;
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 rounded-pill bg-black-soft border border-line-dark px-3 py-1 font-mono text-xs text-cotton">
                  <Clock className="h-3.5 w-3.5 text-tangerine" />
                  {store.profile.weeks} weeks · {store.profile.hoursPerWeek}{" "}
                  hrs/wk
                </span>
                <span className="rounded-pill bg-black-soft border border-line-dark px-3 py-1 font-mono text-xs text-muted-light">
                  {store.recommendResult.normalizedSkills.length} normalized
                  skills matched
                </span>
              </div>
            </div>

            <Link href="/profile" className="shrink-0 self-start">
              <Button
                variant="secondary"
                size="md"
                icon={<Pencil className="h-4 w-4" />}
              >
                Edit profile
              </Button>
            </Link>
          </div>

          {/* 3-Role Readiness Comparison Strip */}
          <div className="pt-5 border-t border-line-dark space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-tangerine">
                Readiness comparison · Estimated readiness (indicative)
              </p>
              <span className="font-mono text-[11px] text-muted-light">
                Computed deterministically in code
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recommendedEntries.map(({ rec, role, gapReport }) => (
                <Link
                  key={role.id}
                  href={`/gap/${role.id}`}
                  className="rounded-panel bg-black-soft border border-line-dark p-3.5 hover:border-tangerine/70 transition-colors focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-sm font-bold text-linen truncate">
                      {role.title}
                    </span>
                    <span className="font-mono text-[11px] text-muted-light shrink-0">
                      {rec.fitLabel}
                    </span>
                  </div>
                  <Meter
                    value={gapReport.readiness}
                    label="Estimated readiness (indicative)"
                    surface="dark"
                  />
                </Link>
              ))}
            </div>
          </div>
        </Card>

        {/* 3-Column Recommended Role Cards */}
        <section aria-label="Recommended career roles">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {recommendedEntries.map(({ rec, role, gapReport }, idx) => (
              <RoleCard
                key={role.id}
                index={idx}
                role={role}
                gapReport={gapReport}
                fitLabel={rec.fitLabel}
                fitReasons={rec.fitReasons}
                watchOuts={rec.watchOuts}
              />
            ))}
          </div>
        </section>

        {/* Collapsible Explore All 8 Supplied Roles */}
        <section className="space-y-4">
          <Card variant="dark" padding="md">
            <button
              type="button"
              onClick={() => setShowAllRoles((prev) => !prev)}
              aria-expanded={showAllRoles}
              className="w-full flex items-center justify-between gap-4 text-left min-h-[44px] cursor-pointer rounded-input focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2"
            >
              <div>
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-tangerine">
                  Full grounded catalog
                </p>
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-linen">
                  Explore all 8 supplied roles
                </h2>
              </div>
              <span className="inline-flex items-center gap-2 font-mono text-xs text-cotton shrink-0">
                {showAllRoles ? "Hide" : "Show all 8"}
                {showAllRoles ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
            </button>

            {showAllRoles && (
              <div className="mt-6 pt-5 border-t border-line-dark grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {allRoleReports.map((report) => {
                  const isRecommended = recommendedEntries.some(
                    (e) => e.role.id === report.role.id
                  );
                  return (
                    <Card
                      key={report.role.id}
                      variant="elevated"
                      padding="sm"
                      className="flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-2xl text-linen uppercase leading-[0.95]">
                            {report.role.title}
                          </h3>
                          {isRecommended && (
                            <Badge variant="tangerine">Top 3</Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-light leading-relaxed">
                          {report.role.tagline}
                        </p>
                        <Meter
                          value={report.readiness}
                          label="Estimated readiness (indicative)"
                          surface="dark"
                        />
                      </div>

                      <Link href={`/gap/${report.role.id}`}>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="w-full"
                          icon={<ArrowRight className="h-3.5 w-3.5" />}
                        >
                          Inspect gap
                        </Button>
                      </Link>
                    </Card>
                  );
                })}
              </div>
            )}
          </Card>
        </section>
      </Container>
    </div>
  );
}
