"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronsDownUp,
  ChevronsUpDown,
  Compass,
  Copy,
  Download,
  Info,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { ErrorBanner } from "@/components/ErrorBanner";
import { LoadingState } from "@/components/LoadingState";
import { ProjectCard } from "@/components/ProjectCard";
import { ResourceList } from "@/components/ResourceList";
import { WeekCard } from "@/components/WeekCard";
import {
  Badge,
  Button,
  Card,
  Container,
  Meter,
  Skeleton,
} from "@/components/ui";
import { ClientApiError, postJsonWithTimeout } from "@/lib/apiClient";
import { getRoleById } from "@/lib/data";
import { activateDemoMode, DEMO_ROADMAP_ROLE_ID } from "@/lib/demo";
import { roadmapToMarkdown } from "@/lib/export";
import { computeGaps, computeProjectedReadiness } from "@/lib/gap";
import { buildUserSkillMap } from "@/lib/skills";
import {
  clearStoredRoadmapForRole,
  makeTaskProgressKey,
  setStoredDemoMode,
  setStoredRoadmapForRole,
  toggleStoredTaskProgress,
} from "@/lib/storage";
import type { ApiErrorCode, RoadmapResponse } from "@/lib/types";
import { useSkillBridgeStore } from "@/lib/useSkillBridgeStore";

export interface RoadmapPageClientProps {
  roleId: string;
}

export function RoadmapPageClient({ roleId }: RoadmapPageClientProps) {
  const store = useSkillBridgeStore();
  const role = useMemo(() => getRoleById(roleId), [roleId]);

  const [requestNonce, setRequestNonce] = useState(0);
  const [allowLiveInDemo, setAllowLiveInDemo] = useState(false);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [copyFallbackMessage, setCopyFallbackMessage] = useState<string | null>(
    null
  );
  const copyTimerRef = useRef<number | null>(null);
  const actionLockRef = useRef(false);
  const [errorState, setErrorState] = useState<{
    roleId: string;
    code: ApiErrorCode;
    message?: string;
  } | null>(null);
  const [expandedWeeks, setExpandedWeeks] = useState<Record<number, boolean>>({
    1: true,
  });

  const cachedRoadmap = role ? store.roadmapsByRole[role.id] : undefined;
  const activeError =
    errorState && role && errorState.roleId === role.id ? errorState : null;

  const shouldAutoFetch =
    store.hydrated &&
    Boolean(store.profile) &&
    Boolean(role) &&
    !cachedRoadmap &&
    (!store.demoMode || allowLiveInDemo) &&
    !activeError;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!shouldAutoFetch || !store.profile || !role) return;

    const controller = new AbortController();

    async function fetchRoadmap() {
      try {
        const data = await postJsonWithTimeout<RoadmapResponse>(
          "/api/roadmap",
          {
            profile: store.profile,
            roleId: role!.id,
            normalizedSkills: store.recommendResult?.normalizedSkills ?? [],
          },
          { signal: controller.signal }
        );

        if (controller.signal.aborted) return;

        actionLockRef.current = false;
        setErrorState(null);
        setStoredRoadmapForRole(role!.id, data);
        if (allowLiveInDemo) {
          setStoredDemoMode(false);
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        actionLockRef.current = false;
        if (err instanceof ClientApiError) {
          setErrorState({
            roleId: role!.id,
            code: err.code,
            message: err.message,
          });
        } else {
          setErrorState({
            roleId: role!.id,
            code: "UNKNOWN",
            message:
              err instanceof Error ? err.message : "Failed to load roadmap.",
          });
        }
      }
    }

    void fetchRoadmap();

    return () => {
      controller.abort();
      actionLockRef.current = false;
    };
  }, [
    shouldAutoFetch,
    store.profile,
    store.recommendResult,
    role,
    requestNonce,
    allowLiveInDemo,
  ]);

  const progressMap = useMemo(
    () => (role ? store.progressByRole[role.id] ?? {} : {}),
    [role, store.progressByRole]
  );

  const baseGap = useMemo(() => {
    if (!role || !store.profile) return null;
    return computeGaps(
      store.profile,
      role.id,
      store.recommendResult?.normalizedSkills ?? []
    );
  }, [role, store.profile, store.recommendResult]);

  const projectedReadiness = useMemo(() => {
    if (!role || !store.profile || !cachedRoadmap) return null;
    const baseMap = buildUserSkillMap(
      store.profile,
      store.recommendResult?.normalizedSkills ?? []
    );
    const completedSkillIds: string[] = [];
    for (const wk of cachedRoadmap.weeks) {
      const wkDone =
        wk.tasks.length > 0 &&
        wk.tasks.every((_, idx) =>
          Boolean(progressMap[makeTaskProgressKey(wk.week, idx)])
        );
      if (wkDone) {
        completedSkillIds.push(...wk.skillsFocus);
      }
    }
    return computeProjectedReadiness(role.id, baseMap, completedSkillIds);
  }, [
    role,
    store.profile,
    store.recommendResult,
    cachedRoadmap,
    progressMap,
  ]);

  const taskTotals = useMemo(() => {
    if (!cachedRoadmap) return { done: 0, total: 0, percent: 0 };
    let total = 0;
    let done = 0;
    for (const wk of cachedRoadmap.weeks) {
      for (let i = 0; i < wk.tasks.length; i++) {
        total += 1;
        if (progressMap[makeTaskProgressKey(wk.week, i)]) {
          done += 1;
        }
      }
    }
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);
    return { done, total, percent };
  }, [cachedRoadmap, progressMap]);

  const activeWeekNumber = useMemo(() => {
    if (!cachedRoadmap) return 1;
    const firstIncomplete = cachedRoadmap.weeks.find((wk) =>
      wk.tasks.some((_, idx) => !progressMap[makeTaskProgressKey(wk.week, idx)])
    );
    return firstIncomplete?.week ?? cachedRoadmap.weeks[0]?.week ?? 1;
  }, [cachedRoadmap, progressMap]);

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
            <div className="pt-2 flex justify-center gap-3">
              <Link href="/roles">
                <Button variant="primary" size="md">
                  Back to roles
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

  if (!store.profile || !baseGap) {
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
                Build Profile To Unlock Roadmap
              </h1>
              <p className="text-sm text-muted-light max-w-md mx-auto">
                We need your starting skills, weeks, and study hours to tailor a{" "}
                {role.title} roadmap.
              </p>
            </div>
            <div className="pt-2 flex justify-center gap-3">
              <Link href="/profile">
                <Button
                  variant="primary"
                  size="lg"
                  icon={<ArrowRight className="h-4 w-4" />}
                >
                  Start your profile
                </Button>
              </Link>
            </div>
          </Card>
        </Container>
      </div>
    );
  }

  const handleRetry = () => {
    if (actionLockRef.current || shouldAutoFetch) return;
    actionLockRef.current = true;
    setErrorState(null);
    setAllowLiveInDemo(true);
    setRequestNonce((n) => n + 1);
  };

  const handleGenerateLiveInDemo = () => {
    if (actionLockRef.current || shouldAutoFetch) return;
    actionLockRef.current = true;
    setErrorState(null);
    setAllowLiveInDemo(true);
  };

  const handleRegenerate = () => {
    if (actionLockRef.current || shouldAutoFetch) return;
    actionLockRef.current = true;
    setErrorState(null);
    setAllowLiveInDemo(true);
    clearStoredRoadmapForRole(role.id);
    setRequestNonce((n) => n + 1);
  };

  const handleLoadDemoInRoadmap =
    role.id === DEMO_ROADMAP_ROLE_ID
      ? () => {
          activateDemoMode();
          setErrorState(null);
          setAllowLiveInDemo(false);
        }
      : undefined;

  const buildMarkdown = () => {
    if (!cachedRoadmap || !store.profile) return "";
    return roadmapToMarkdown({
      profile: store.profile,
      role,
      gapReport: baseGap,
      roadmap: cachedRoadmap,
      progressMap,
      projectedReadiness,
    });
  };

  const handleCopyMarkdown = async () => {
    const markdown = buildMarkdown();
    if (!markdown) return;
    setCopyFallbackMessage(null);

    let succeeded = false;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(markdown);
        succeeded = true;
      } catch {
        succeeded = false;
      }
    }

    if (!succeeded && typeof document !== "undefined") {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = markdown;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        succeeded = document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch {
        succeeded = false;
      }
    }

    if (succeeded) {
      setCopiedMarkdown(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedMarkdown(false);
      }, 2500);
    } else {
      setCopyFallbackMessage(
        "Clipboard access was blocked — use Download .md instead."
      );
    }
  };

  const handleDownloadMarkdown = () => {
    const markdown = buildMarkdown();
    if (!markdown || typeof document === "undefined") return;
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `skillbridge-${role.id}-roadmap.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExpandAll = (expand: boolean) => {
    if (!cachedRoadmap) return;
    const next: Record<number, boolean> = {};
    for (const wk of cachedRoadmap.weeks) {
      next[wk.week] = expand;
    }
    setExpandedWeeks(next);
  };

  if (!cachedRoadmap) {
    return (
      <div className="py-10 sm:py-14">
        <Container className="space-y-6">
          <Link
            href={`/gap/${role.id}`}
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-muted-light hover:text-tangerine transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to {role.title} skill gap
          </Link>

          {activeError ? (
            <ErrorBanner
              code={activeError.code}
              message={activeError.message}
              onRetry={handleRetry}
              onLoadDemo={handleLoadDemoInRoadmap}
              secondaryAction={
                <Link href={`/gap/${role.id}`}>
                  <Button variant="secondary" size="sm">
                    Back to skill gap
                  </Button>
                </Link>
              }
            />
          ) : store.demoMode && !allowLiveInDemo ? (
            <Card variant="dark" padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="demo">DEMO MODE</Badge>
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-muted-light">
                  Pre-baked demo coverage
                </span>
              </div>
              <h1 className="font-display text-4xl text-linen uppercase leading-[0.92]">
                {role.title} Roadmap
              </h1>
              <p className="text-sm sm:text-base text-cotton/90 max-w-2xl leading-relaxed">
                Pre-baked demo roadmap is ready for Frontend Developer.
                Generate a live AI roadmap for this role?
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleGenerateLiveInDemo}
                  disabled={shouldAutoFetch}
                  icon={<Sparkles className="h-4 w-4" />}
                >
                  Generate live AI roadmap
                </Button>
                <Link href={`/roadmap/${DEMO_ROADMAP_ROLE_ID}`}>
                  <Button variant="secondary" size="md">
                    Open Frontend Developer demo
                  </Button>
                </Link>
              </div>
            </Card>
          ) : (
            <LoadingState mode="roadmap" roleTitle={role.title} />
          )}
        </Container>
      </div>
    );
  }

  const readinessDelta =
    projectedReadiness !== null ? projectedReadiness - baseGap.readiness : 0;

  return (
    <div className="py-10 sm:py-14">
      <Container className="space-y-10">
        {/* Back Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/gap/${role.id}`}
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-muted-light hover:text-tangerine transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to {role.title} skill gap
          </Link>

          <Link
            href="/roles"
            className="font-mono text-xs uppercase tracking-[0.12em] text-muted-light hover:text-linen transition-colors"
          >
            All role matches
          </Link>
        </div>

        {/* Roadmap Summary & Progress Header */}
        <Card variant="dark" padding="lg" className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="tangerine">
                  {cachedRoadmap.weeks.length}-Week Execution Plan
                </Badge>
                {store.demoMode && <Badge variant="demo">Demo Mode</Badge>}
                <span className="font-mono text-xs text-muted-light">
                  Cap: {store.profile.hoursPerWeek} hrs/wk
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-6xl text-linen uppercase leading-[0.9]">
                {role.title} Roadmap
              </h1>

              <p className="text-sm sm:text-base text-cotton/90 leading-relaxed">
                {cachedRoadmap.summary}
              </p>
            </div>

            {/* Export Toolbar + Regenerate */}
            <div className="space-y-2 shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleCopyMarkdown}
                  icon={
                    copiedMarkdown ? (
                      <Check className="h-3.5 w-3.5 text-status-have" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )
                  }
                >
                  {copiedMarkdown ? "Copied!" : "Copy as Markdown"}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleDownloadMarkdown}
                  icon={<Download className="h-3.5 w-3.5" />}
                >
                  Download .md
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRegenerate}
                  disabled={shouldAutoFetch}
                  className="border border-line-dark"
                  icon={<RefreshCw className="h-3.5 w-3.5" />}
                >
                  Regenerate
                </Button>
              </div>
              {copyFallbackMessage && (
                <p
                  role="status"
                  className="text-xs font-mono text-status-partial"
                >
                  {copyFallbackMessage}
                </p>
              )}
            </div>
          </div>

          {/* Completion Progress + Live Projected Readiness */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-line-dark">
            <div className="rounded-panel bg-black-soft border border-line-dark p-4 space-y-2">
              <Meter
                value={taskTotals.percent}
                label="Weekly task completion"
                surface="dark"
              />
              <p className="font-mono text-xs text-muted-light tabular-nums">
                {taskTotals.done} of {taskTotals.total} tasks checked · saved
                automatically
              </p>
            </div>

            <div className="rounded-panel bg-black-soft border border-line-dark p-4 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-tangerine flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                  Live projected readiness
                </p>
                <p className="text-xs text-muted-light">
                  Estimated readiness (indicative) based on completed weeks
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="font-display text-4xl text-linen tabular-nums leading-none">
                  {projectedReadiness ?? baseGap.readiness}%
                </span>
                {readinessDelta > 0 && (
                  <div className="font-mono text-[11px] font-bold text-status-have mt-1">
                    +{readinessDelta}% gained
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Weekly Timeline */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-tangerine">
                Week-by-week timeline
              </p>
              <h2 className="font-display text-3xl sm:text-4xl text-linen uppercase mt-1">
                Weekly Milestones & Checklists
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleExpandAll(true)}
                icon={<ChevronsUpDown className="h-3.5 w-3.5" />}
              >
                Expand all
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleExpandAll(false)}
                icon={<ChevronsDownUp className="h-3.5 w-3.5" />}
              >
                Collapse all
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {cachedRoadmap.weeks.map((week) => (
              <WeekCard
                key={week.week}
                week={week}
                maxHoursPerWeek={store.profile!.hoursPerWeek}
                expanded={Boolean(expandedWeeks[week.week])}
                onToggleExpand={() =>
                  setExpandedWeeks((prev) => ({
                    ...prev,
                    [week.week]: !prev[week.week],
                  }))
                }
                completedMap={progressMap}
                onToggleTask={(weekNum, taskIdx) =>
                  toggleStoredTaskProgress(role.id, weekNum, taskIdx)
                }
                isActiveWeek={week.week === activeWeekNumber}
              />
            ))}
          </div>
        </section>

        {/* Portfolio Projects */}
        <section className="space-y-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-tangerine">
              Proof of work
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-linen uppercase mt-1">
              Portfolio Project Ideas
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {cachedRoadmap.projects.map((project, idx) => (
              <ProjectCard key={idx} project={project} index={idx} />
            ))}
          </div>
        </section>

        {/* Study Resources */}
        <section className="space-y-4">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-tangerine">
              Curated study prompts
            </p>
            <h2 className="font-display text-3xl sm:text-4xl text-linen uppercase mt-1">
              Recommended Learning Leads
            </h2>
          </div>

          <ResourceList resources={cachedRoadmap.resources} />
        </section>

        {/* Assumptions & Scope */}
        {cachedRoadmap.assumptions.length > 0 && (
          <Card variant="linen" padding="md" className="space-y-3">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-muted-dark flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-ink" aria-hidden="true" />
              Assumptions & realistic scope
            </p>
            <ul className="space-y-1.5">
              {cachedRoadmap.assumptions.map((item, idx) => (
                <li
                  key={idx}
                  className="text-sm text-ink leading-relaxed flex items-start gap-2"
                >
                  <span className="font-bold text-ink">·</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </Container>
    </div>
  );
}
