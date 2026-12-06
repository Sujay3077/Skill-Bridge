"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Compass,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { GapList } from "@/components/GapList";
import { ReadinessMeter } from "@/components/ReadinessMeter";
import {
  Badge,
  Button,
  Card,
  Container,
  Skeleton,
} from "@/components/ui";
import { getRoleById } from "@/lib/data";
import { computeGaps } from "@/lib/gap";
import { clearStoredRoadmapForRole } from "@/lib/storage";
import { useSkillBridgeStore } from "@/lib/useSkillBridgeStore";

export interface GapPageClientProps {
  roleId: string;
}

export function GapPageClient({ roleId }: GapPageClientProps) {
  const router = useRouter();
  const store = useSkillBridgeStore();
  const role = useMemo(() => getRoleById(roleId), [roleId]);
  const [navigating, setNavigating] = useState(false);
  const actionLockRef = useRef(false);

  const gapReport = useMemo(() => {
    if (!role || !store.profile) return null;
    return computeGaps(
      store.profile,
      role.id,
      store.recommendResult?.normalizedSkills ?? []
    );
  }, [role, store.profile, store.recommendResult]);

  if (!role) {
    return (
      <div className="py-14 sm:py-20">
        <Container size="narrow">
          <Card variant="dark" padding="lg" className="text-center space-y-5">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-status-missing">
              404 · Unknown role
            </p>
            <h1 className="font-display text-4xl sm:text-5xl text-linen uppercase leading-[0.92]">
              Role Not Found
            </h1>
            <p className="text-sm text-muted-light max-w-md mx-auto">
              &ldquo;{roleId}&rdquo; is not one of the 8 grounded roles in our
              catalog.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link href="/roles">
                <Button variant="primary" size="md">
                  Back to roles
                </Button>
              </Link>
              <Link href="/profile">
                <Button variant="secondary" size="md">
                  Edit profile
                </Button>
              </Link>
            </div>
          </Card>
        </Container>
      </div>
    );
  }

  if (!store.hydrated) {
    return (
      <div className="py-10 sm:py-14">
        <Container className="space-y-6">
          <Skeleton variant="line" className="h-8 w-44" />
          <Skeleton variant="card" className="h-56" />
          <Skeleton variant="card" className="h-80" />
        </Container>
      </div>
    );
  }

  if (!store.profile || !gapReport) {
    return (
      <div className="py-14 sm:py-20">
        <Container size="narrow">
          <Card variant="dark" padding="lg" className="text-center space-y-5">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-panel bg-tangerine/15 border border-tangerine/40 text-tangerine">
              <Compass className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-tangerine">
                Profile required
              </p>
              <h1 className="font-display text-4xl sm:text-5xl text-linen uppercase leading-[0.92]">
                Inspect {role.title}
              </h1>
              <p className="text-sm text-muted-light max-w-md mx-auto leading-relaxed">
                Complete your 3-step skill profile first so SkillBridge can
                compute your deterministic skill gap for {role.title}.
              </p>
            </div>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link href="/profile">
                <Button
                  variant="primary"
                  size="lg"
                  icon={<ArrowRight className="h-4 w-4" />}
                >
                  Start your profile
                </Button>
              </Link>
              <Link href="/roles">
                <Button variant="secondary" size="lg">
                  Back to roles
                </Button>
              </Link>
            </div>
          </Card>
        </Container>
      </div>
    );
  }

  const savedRoadmap = store.roadmapsByRole[role.id];

  const handleGoToRoadmap = () => {
    if (actionLockRef.current) return;
    actionLockRef.current = true;
    setNavigating(true);
    router.push(`/roadmap/${role.id}`);
  };

  const handleRegenerate = () => {
    if (actionLockRef.current) return;
    actionLockRef.current = true;
    setNavigating(true);
    clearStoredRoadmapForRole(role.id);
    router.push(`/roadmap/${role.id}`);
  };

  return (
    <div className="py-10 sm:py-14">
      <Container className="space-y-8">
        {/* Back Nav */}
        <div>
          <Link
            href="/roles"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-muted-light hover:text-tangerine transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to role matches
          </Link>
        </div>

        {/* Role Header */}
        <Card variant="dark" padding="lg" className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="tangerine">Grounded Role Spec</Badge>
                {role.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-pill bg-black-soft border border-line-dark px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-cotton"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <h1 className="font-display text-4xl sm:text-6xl text-linen uppercase leading-[0.9]">
                {role.title}
              </h1>

              <p className="text-sm sm:text-base text-cotton/90 leading-relaxed">
                {role.summary}
              </p>
            </div>

            <div className="rounded-panel bg-black-soft border border-line-dark p-4 lg:w-80 shrink-0 space-y-2.5">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-tangerine flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                Typical work
              </p>
              <ul className="space-y-1.5">
                {role.typicalWork.map((item, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-linen/85 leading-relaxed flex items-start gap-2"
                  >
                    <span className="text-tangerine font-bold">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>

        {/* Readiness Meter + CTA */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6 items-stretch">
          <ReadinessMeter gapReport={gapReport} />

          <Card
            variant="dark"
            padding="lg"
            className="flex flex-col justify-between gap-5"
          >
            <div className="space-y-2">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-tangerine">
                Next step · Personal execution plan
              </p>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-linen leading-tight">
                {savedRoadmap
                  ? `Your ${store.profile.weeks}-week roadmap is ready`
                  : `Turn these gaps into a ${store.profile.weeks}-week roadmap`}
              </h2>
              <p className="text-sm text-muted-light leading-relaxed">
                Prioritizes your missing and partial skills first, stays within{" "}
                {store.profile.hoursPerWeek} hrs/week, and includes targeted
                portfolio builds.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3">
              {savedRoadmap ? (
                <>
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleGoToRoadmap}
                    disabled={navigating}
                    loading={navigating}
                    className="w-full"
                    icon={<ArrowRight className="h-4 w-4" />}
                  >
                    View saved roadmap
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={handleRegenerate}
                    disabled={navigating}
                    className="w-full"
                    icon={<RefreshCw className="h-4 w-4" />}
                  >
                    Regenerate roadmap
                  </Button>
                </>
              ) : (
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleGoToRoadmap}
                  disabled={navigating}
                  loading={navigating}
                  className="w-full"
                  icon={<Sparkles className="h-4 w-4" />}
                >
                  Generate {store.profile.weeks}-week roadmap
                </Button>
              )}
            </div>
          </Card>
        </div>

        {/* Deterministic Skill Gap Breakdown */}
        <section className="space-y-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-tangerine">
              Deterministic breakdown
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-linen uppercase mt-1">
              Required Skills For {role.title}
            </h2>
          </div>

          <GapList gapReport={gapReport} />
        </section>
      </Container>
    </div>
  );
}
