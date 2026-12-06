"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Plus,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { ErrorBanner } from "@/components/ErrorBanner";
import { LoadingState } from "@/components/LoadingState";
import {
  Badge,
  Button,
  Card,
  Chip,
  Container,
  Input,
  Skeleton,
  Stepper,
  Textarea,
} from "@/components/ui";
import { ClientApiError, postJsonWithTimeout } from "@/lib/apiClient";
import { getSkillName, getSkills, INTEREST_OPTIONS } from "@/lib/data";
import { activateDemoMode } from "@/lib/demo";
import { normalizeSkillText } from "@/lib/skills";
import {
  clearStaleAiOutputs,
  setStoredDemoMode,
  setStoredProfile,
  setStoredRecommendResult,
} from "@/lib/storage";
import {
  ProfileSchema,
  type ApiErrorCode,
  type Profile,
  type ProfileSkillInput,
  type RecommendResponse,
  type SkillLevel,
} from "@/lib/types";
import { useSkillBridgeStore } from "@/lib/useSkillBridgeStore";

const PROFILE_STEPS = [
  { label: "Interests & Name", shortLabel: "Interests" },
  { label: "Current Skills", shortLabel: "Skills" },
  { label: "Goal & Time", shortLabel: "Goal" },
];

const LEVEL_OPTIONS: { value: SkillLevel; label: string; hint: string }[] = [
  { value: 1, label: "1 · Beginner", hint: "Follows tutorials" },
  { value: 2, label: "2 · Intermediate", hint: "Builds solo" },
  { value: 3, label: "3 · Comfortable", hint: "Debugs & teaches" },
];

const STARTER_GOALS = [
  "Land a frontend or full-stack web internship before graduation with 2 deployed React projects.",
  "Transition into entry-level data analytics by building SQL + Python portfolio dashboards.",
  "Prepare for cloud & DevOps internships by mastering Linux, Docker, and CI/CD pipelines.",
];

const QUICK_ADD_SKILL_IDS = [
  "html-css",
  "javascript",
  "typescript",
  "react",
  "python",
  "sql",
  "git",
  "nodejs",
  "figma",
  "docker",
  "linux",
  "pandas",
  "dsa",
  "communication",
];

function ProfileForm({
  initialProfile,
  isDemoMode,
}: {
  initialProfile: Profile | null;
  isDemoMode: boolean;
}) {
  const router = useRouter();
  const catalogSkills = useMemo(() => getSkills(), []);

  const [step, setStep] = useState(0);
  const [name, setName] = useState(initialProfile?.name ?? "");
  const [interests, setInterests] = useState<string[]>(
    initialProfile?.interests ?? []
  );
  const [skills, setSkills] = useState<ProfileSkillInput[]>(
    initialProfile?.skills ?? []
  );
  const [beginnerConfirmed, setBeginnerConfirmed] = useState(false);

  const [draftSkill, setDraftSkill] = useState("");
  const [draftLevel, setDraftLevel] = useState<SkillLevel>(1);

  const [goal, setGoal] = useState(initialProfile?.goal ?? "");
  const [weeks, setWeeks] = useState<4 | 8 | 12>(initialProfile?.weeks ?? 8);
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(
    initialProfile?.hoursPerWeek ?? 8
  );

  const [stepError, setStepError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [apiError, setApiError] = useState<{
    code: ApiErrorCode;
    message?: string;
  } | null>(null);

  const matchedCatalogId = useMemo(
    () => normalizeSkillText(draftSkill),
    [draftSkill]
  );

  const addedNormalizedSet = useMemo(() => {
    const set = new Set<string>();
    for (const item of skills) {
      const id = normalizeSkillText(item.text);
      if (id) set.add(id);
      set.add(item.text.trim().toLowerCase());
    }
    return set;
  }, [skills]);

  const quickAddOptions = useMemo(() => {
    const quick = QUICK_ADD_SKILL_IDS.map((id) =>
      catalogSkills.find((s) => s.id === id)
    ).filter((s): s is NonNullable<typeof s> => Boolean(s));

    return quick.filter(
      (s) =>
        !addedNormalizedSet.has(s.id) &&
        !addedNormalizedSet.has(s.name.toLowerCase())
    );
  }, [catalogSkills, addedNormalizedSet]);

  const toggleInterest = (option: string) => {
    setStepError(null);
    setInterests((prev) =>
      prev.includes(option)
        ? prev.filter((item) => item !== option)
        : [...prev, option]
    );
  };

  const addSkill = (textToAdd: string, levelToAdd: SkillLevel) => {
    const trimmed = textToAdd.trim().slice(0, 80);
    if (!trimmed) return;

    setStepError(null);
    setBeginnerConfirmed(false);

    const normalizedId = normalizeSkillText(trimmed);
    const displayLabel = normalizedId ? getSkillName(normalizedId) : trimmed;

    setSkills((prev) => {
      const existingIdx = prev.findIndex((s) => {
        const existingNorm = normalizeSkillText(s.text);
        if (normalizedId && existingNorm) return existingNorm === normalizedId;
        return s.text.trim().toLowerCase() === trimmed.toLowerCase();
      });

      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx] = { text: displayLabel, level: levelToAdd };
        return next;
      }
      return [...prev, { text: displayLabel, level: levelToAdd }];
    });

    setDraftSkill("");
  };

  const removeSkill = (index: number) => {
    setSkills((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleBeginnerContinue = () => {
    setSkills([]);
    setBeginnerConfirmed(true);
    setStepError(null);
    setStep(2);
  };

  const validateStep = (targetStep: number): boolean => {
    if (targetStep === 0 && interests.length < 1) {
      setStepError("Select at least one interest so we can tailor role fit.");
      return false;
    }
    setStepError(null);
    return true;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((prev) => Math.min(prev + 1, PROFILE_STEPS.length - 1));
  };

  const handleStepClick = (targetIdx: number) => {
    if (targetIdx < step) {
      setStepError(null);
      setStep(targetIdx);
      return;
    }
    if (validateStep(step)) {
      setStep(targetIdx);
    }
  };

  const buildValidatedProfile = (): Profile | null => {
    const candidate = {
      name: name.trim() || undefined,
      interests,
      skills,
      goal: goal.trim(),
      weeks,
      hoursPerWeek,
    };

    const parsed = ProfileSchema.safeParse(candidate);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      setStepError(firstIssue?.message ?? "Please review your profile inputs.");
      return null;
    }
    return parsed.data;
  };

  const handleSubmit = async () => {
    if (submittingRef.current) return;
    setStepError(null);
    setApiError(null);

    const validated = buildValidatedProfile();
    if (!validated) return;

    submittingRef.current = true;
    setStoredProfile(validated);
    setSubmitting(true);

    try {
      const data = await postJsonWithTimeout<RecommendResponse>(
        "/api/recommend",
        validated
      );
      clearStaleAiOutputs();
      setStoredProfile(validated);
      setStoredRecommendResult(data);
      setStoredDemoMode(false);
      router.push("/roles");
    } catch (error) {
      if (error instanceof ClientApiError) {
        setApiError({
          code: error.code,
          message: error.message,
        });
      } else {
        setApiError({
          code: "UNKNOWN",
          message:
            error instanceof Error ? error.message : "Network error occurred.",
        });
      }
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const handleLoadDemoFromProfile = () => {
    if (submittingRef.current) return;
    activateDemoMode();
    router.push("/roles");
  };

  if (submitting) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-tangerine">
            Generating personalized matches
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-linen uppercase leading-[0.92]">
            Analyzing Your Profile
          </h1>
        </div>
        <LoadingState mode="recommend" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Title & Stepper */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-tangerine">
                Step {step + 1} of 3
              </span>
              {isDemoMode && <Badge variant="demo">Demo Profile Loaded</Badge>}
            </div>
            <h1 className="font-display text-4xl sm:text-6xl text-linen uppercase leading-[0.9]">
              Build Your Skill Profile
            </h1>
          </div>
          <div className="space-y-1.5 sm:text-right max-w-sm">
            <p className="text-sm text-muted-light">
              Saved locally in your browser. Adjust anytime and re-run role
              recommendations.
            </p>
            <button
              type="button"
              onClick={handleLoadDemoFromProfile}
              className="text-xs font-mono text-tangerine hover:underline underline-offset-4 cursor-pointer"
            >
              In a hurry? Load instant demo profile →
            </button>
          </div>
        </div>

        <Stepper
          steps={PROFILE_STEPS}
          currentStep={step}
          onStepClick={handleStepClick}
        />
      </div>

      {apiError && (
        <ErrorBanner
          code={apiError.code}
          message={apiError.message}
          onRetry={handleSubmit}
        />
      )}

      {/* Main Form Card */}
      <Card variant="dark" padding="lg" className="space-y-6">
        {step === 0 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-linen">
                What pulls your curiosity right now?
              </h2>
              <p className="mt-1 text-sm text-muted-light">
                Pick at least one area of interest. Your choices help Gemini
                balance Strong, Good, and Stretch role suggestions.
              </p>
            </div>

            <Input
              id="profile-name"
              label="Display name"
              optionalText="Optional"
              placeholder="e.g., Priya Nair"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={80}
              hint="Used only to personalize your local profile and roadmap header."
            />

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span
                  id="interests-group-label"
                  className="text-sm font-semibold text-linen"
                >
                  Areas of interest{" "}
                  <span className="text-tangerine font-mono text-xs">
                    ({interests.length} selected)
                  </span>
                </span>
                {interests.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setInterests([])}
                    className="min-h-[44px] inline-flex items-center px-2 text-xs text-muted-light hover:text-linen underline cursor-pointer"
                  >
                    Clear selection
                  </button>
                )}
              </div>

              <div
                className="flex flex-wrap gap-2.5"
                role="group"
                aria-labelledby="interests-group-label"
              >
                {INTEREST_OPTIONS.map((option) => (
                  <Chip
                    key={option}
                    variant="selectable"
                    label={option}
                    selected={interests.includes(option)}
                    onClick={() => toggleInterest(option)}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-linen">
                  Log skills you already have
                </h2>
                <p className="mt-1 text-sm text-muted-light">
                  Type any skill or abbreviation (like js, py, tailwind,
                  postgres) and pick how comfortable you feel today.
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBeginnerContinue}
                className="shrink-0 self-start border border-line-dark"
                icon={<UserCheck className="h-3.5 w-3.5" />}
              >
                I&apos;m a complete beginner
              </Button>
            </div>

            {beginnerConfirmed && skills.length === 0 && (
              <div className="rounded-panel bg-tangerine/10 border border-tangerine/40 p-3.5 text-sm text-linen">
                Starting from scratch is completely valid — we&apos;ll treat all
                core role skills as clean building blocks in your roadmap.
              </div>
            )}

            {/* Skill Entry Controls */}
            <div className="rounded-panel bg-black-soft border border-line-dark p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-3 items-end">
                <Input
                  id="skill-input"
                  label="Add a skill"
                  placeholder="Type a skill (e.g., React, Python, SQL, Figma) and press Enter"
                  value={draftSkill}
                  onChange={(e) => {
                    setDraftSkill(e.target.value);
                    setStepError(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill(draftSkill, draftLevel);
                    }
                  }}
                  maxLength={80}
                />

                <Button
                  variant="primary"
                  size="md"
                  onClick={() => addSkill(draftSkill, draftLevel)}
                  disabled={!draftSkill.trim()}
                  icon={<Plus className="h-4 w-4" />}
                  className="w-full md:w-auto"
                >
                  Add skill
                </Button>
              </div>

              {/* Local Catalog Match Hint */}
              {draftSkill.trim().length >= 1 && (
                <p className="font-mono text-xs">
                  {matchedCatalogId ? (
                    <span className="text-status-have">
                      ✓ Matched in catalog: {getSkillName(matchedCatalogId)}
                    </span>
                  ) : (
                    <span className="text-cotton">
                      Custom skill — AI will map aliases when analyzing your
                      profile
                    </span>
                  )}
                </p>
              )}

              {/* Proficiency Selector */}
              <div className="space-y-2">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted-light">
                  Comfort level for this skill
                </p>
                <div
                  className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                  role="radiogroup"
                  aria-label="Skill proficiency level"
                >
                  {LEVEL_OPTIONS.map((opt) => {
                    const active = draftLevel === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setDraftLevel(opt.value)}
                        className={`min-h-[44px] rounded-panel border px-3.5 py-2.5 text-left transition-all cursor-pointer focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2 ${
                          active
                            ? "bg-tangerine/15 border-tangerine text-linen"
                            : "bg-black-hole border-line-dark text-muted-light hover:border-cotton/40 hover:text-linen"
                        }`}
                      >
                        <div className="text-xs font-bold text-linen flex items-center justify-between">
                          <span>{opt.label}</span>
                          {active && (
                            <Check
                              className="h-3.5 w-3.5 text-tangerine"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <div className="text-[11px] text-muted-light mt-0.5">
                          {opt.hint}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Added Skills */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted-light">
                  Your skills ({skills.length})
                </p>
                {skills.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSkills([])}
                    className="text-xs text-muted-light hover:text-linen underline cursor-pointer"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {skills.length === 0 ? (
                <p className="text-sm text-muted-light py-2">
                  No skills added yet. Pick quick-add pills below or click
                  &ldquo;I&apos;m a complete beginner&rdquo;.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, idx) => (
                    <Chip
                      key={`${skill.text}-${idx}`}
                      variant="removable"
                      label={skill.text}
                      level={skill.level}
                      onRemove={() => removeSkill(idx)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Quick-Add Filtered Catalog Pills */}
            {quickAddOptions.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-line-dark">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted-light">
                  Quick-add popular student skills (adds at level {draftLevel})
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickAddOptions.map((skill) => (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => addSkill(skill.name, draftLevel)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 rounded-pill border border-line-dark bg-black-soft px-3.5 py-2 text-xs font-medium text-cotton hover:border-tangerine hover:text-linen transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2"
                    >
                      <Plus className="h-3 w-3 text-tangerine" />
                      {skill.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-linen">
                Define your goal and study horizon
              </h2>
              <p className="mt-1 text-sm text-muted-light">
                Your timeline and weekly hours control roadmap pacing — AI
                tasks will never exceed your weekly hour budget.
              </p>
            </div>

            <div className="space-y-3">
              <Textarea
                id="profile-goal"
                label="Your career goal"
                placeholder="Describe the role or internship milestone you are aiming for..."
                value={goal}
                onChange={(e) => {
                  setGoal(e.target.value);
                  setStepError(null);
                }}
                maxLength={400}
                rows={4}
                hint={`${goal.trim().length} / 400 characters (minimum 5 characters)`}
              />

              <div className="space-y-2">
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-muted-light">
                  Starter goal prompts (click to fill)
                </p>
                <div className="flex flex-col gap-2">
                  {STARTER_GOALS.map((starter, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setGoal(starter);
                        setStepError(null);
                      }}
                      className="min-h-[44px] text-left rounded-panel border border-line-dark bg-black-soft px-4 py-3 text-xs sm:text-sm text-cotton hover:border-tangerine hover:text-linen transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2"
                    >
                      &ldquo;{starter}&rdquo;
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Duration & Hours */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-line-dark">
              <div className="space-y-3">
                <p className="text-sm font-semibold text-linen">
                  Target roadmap length
                </p>
                <div
                  className="grid grid-cols-3 gap-2.5"
                  role="radiogroup"
                  aria-label="Roadmap duration in weeks"
                >
                  {([4, 8, 12] as const).map((w) => {
                    const active = weeks === w;
                    return (
                      <button
                        key={w}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setWeeks(w)}
                        className={`min-h-[56px] rounded-panel border p-3 text-center transition-all cursor-pointer focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2 ${
                          active
                            ? "bg-tangerine border-tangerine text-ink font-bold"
                            : "bg-black-soft border-line-dark text-linen hover:border-cotton/40"
                        }`}
                      >
                        <div className="font-display text-2xl leading-none">
                          {w}
                        </div>
                        <div className="font-mono text-[10px] uppercase tracking-[0.12em] mt-1">
                          weeks
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <label
                    htmlFor="hours-slider"
                    className="text-sm font-semibold text-linen"
                  >
                    Weekly study budget
                  </label>
                  <span className="font-display text-2xl text-tangerine tabular-nums leading-none">
                    {hoursPerWeek} hrs / wk
                  </span>
                </div>

                <input
                  id="hours-slider"
                  type="range"
                  min={3}
                  max={30}
                  step={1}
                  value={hoursPerWeek}
                  onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                  className="w-full accent-tangerine cursor-pointer h-2 bg-black-soft rounded-pill"
                />

                <div className="flex items-center justify-between font-mono text-[11px] text-muted-light">
                  <span>3 hrs/wk</span>
                  <span className="text-cotton tabular-nums">
                    {weeks * hoursPerWeek} total study hours
                  </span>
                  <span>30 hrs/wk</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Inline Step Validation Error */}
        {stepError && (
          <div
            role="alert"
            className="rounded-panel border border-status-missing/50 bg-status-missing/10 px-4 py-3 text-sm text-status-missing"
          >
            {stepError}
          </div>
        )}

        {/* Navigation Footer */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-line-dark">
          <div>
            {step > 0 && (
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  setStepError(null);
                  setStep((prev) => Math.max(0, prev - 1));
                }}
                icon={<ArrowLeft className="h-4 w-4" />}
                className="w-full sm:w-auto"
              >
                Back
              </Button>
            )}
          </div>

          <div>
            {step < PROFILE_STEPS.length - 1 ? (
              <Button
                variant="primary"
                size="md"
                onClick={handleNext}
                icon={<ArrowRight className="h-4 w-4" />}
                className="w-full sm:w-auto"
              >
                Continue
              </Button>
            ) : (
              <Button
                variant="primary"
                size="lg"
                onClick={handleSubmit}
                disabled={submitting}
                loading={submitting}
                icon={<Sparkles className="h-4 w-4" />}
                className="w-full sm:w-auto"
              >
                Get role recommendations
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function ProfilePage() {
  const store = useSkillBridgeStore();
  const hasProfile = store.hydrated && store.profile !== null;
  const [prevHasProfile, setPrevHasProfile] = useState(hasProfile);
  const [resetEpoch, setResetEpoch] = useState(0);

  if (prevHasProfile !== hasProfile) {
    setPrevHasProfile(hasProfile);
    if (!hasProfile) {
      setResetEpoch((epoch) => epoch + 1);
    }
  }

  return (
    <div className="py-10 sm:py-14">
      <Container size="narrow">
        {!store.hydrated ? (
          <div className="space-y-6">
            <Skeleton variant="line" className="h-10 w-64" />
            <Skeleton variant="card" className="h-96" />
          </div>
        ) : (
          <ProfileForm
            key={resetEpoch}
            initialProfile={store.profile}
            isDemoMode={store.demoMode}
          />
        )}
      </Container>
    </div>
  );
}
