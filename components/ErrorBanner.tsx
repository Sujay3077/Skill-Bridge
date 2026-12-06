"use client";

import { useRouter } from "next/navigation";
import { AlertTriangle, RefreshCw, Sparkles } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { activateDemoMode } from "@/lib/demo";
import type { ApiErrorCode } from "@/lib/types";

export interface ErrorBannerProps {
  code: ApiErrorCode;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  onLoadDemo?: () => void;
  hideDemoFallback?: boolean;
  secondaryAction?: React.ReactNode;
}

const ERROR_COPY: Record<
  ApiErrorCode,
  { title: string; guidance: string }
> = {
  NO_KEY: {
    title: "Gemini API key not configured",
    guidance:
      "Add a valid GEMINI_API_KEY to .env.local on the server to generate live recommendations and roadmaps — or load instant demo mode below.",
  },
  RATE_LIMIT: {
    title: "AI request limit reached",
    guidance:
      "The Gemini API rate limit was hit. Wait 15–30 seconds and click Retry, or switch to instant demo mode.",
  },
  BAD_OUTPUT: {
    title: "AI returned an unexpected format",
    guidance:
      "Our strict schema validator rejected the response so no ungrounded data was shown. Click Retry for a fresh structured pass.",
  },
  TIMEOUT: {
    title: "Request timed out",
    guidance:
      "The AI request timed out after 30 seconds. Your inputs are saved locally — click Retry or load instant demo mode.",
  },
  INVALID_INPUT: {
    title: "Profile details need a quick check",
    guidance:
      "Please verify your interests, goal length (5–400 chars), and weekly schedule before retrying.",
  },
  UNKNOWN: {
    title: "Something went wrong",
    guidance:
      "We hit an unexpected error reaching the AI route. Your saved local progress is untouched.",
  },
};

export function ErrorBanner({
  code,
  message,
  onRetry,
  retryLabel = "Retry",
  onLoadDemo,
  hideDemoFallback = false,
  secondaryAction,
}: ErrorBannerProps) {
  const router = useRouter();
  const copy = ERROR_COPY[code] ?? ERROR_COPY.UNKNOWN;

  const handleLoadDemo = () => {
    if (onLoadDemo) {
      onLoadDemo();
      return;
    }
    activateDemoMode();
    router.push("/roles");
  };

  return (
    <Card
      variant="dark"
      padding="md"
      className="border-status-missing/50 bg-status-missing/10"
      role="alert"
    >
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-panel bg-status-missing/15 border border-status-missing/40 text-status-missing">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-bold text-linen">{copy.title}</h3>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] px-2 py-0.5 rounded-pill bg-black-soft border border-status-missing/40 text-status-missing">
                {code}
              </span>
            </div>
            <p className="text-sm text-linen/85 leading-relaxed">
              {copy.guidance}
            </p>
            {message && message !== copy.guidance && (
              <p className="text-xs font-mono text-muted-light pt-0.5">
                {message}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onRetry && (
            <Button
              variant="primary"
              size="sm"
              onClick={onRetry}
              icon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              {retryLabel}
            </Button>
          )}
          {!hideDemoFallback && (
            <Button
              variant="secondary"
              size="sm"
              onClick={handleLoadDemo}
              icon={<Sparkles className="h-3.5 w-3.5 text-tangerine" />}
            >
              Load instant demo mode
            </Button>
          )}
          {secondaryAction}
        </div>
      </div>
    </Card>
  );
}
