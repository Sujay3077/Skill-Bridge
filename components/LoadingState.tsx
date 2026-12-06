"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Card, Skeleton } from "@/components/ui";

export interface LoadingStateProps {
  mode?: "recommend" | "roadmap";
  roleTitle?: string;
}

const RECOMMEND_MESSAGES = [
  "Normalizing your skill aliases against our 42-skill catalog...",
  "Mapping your interests and goal against 8 grounded career roles...",
  "Balancing Strong, Good, and Stretch role options...",
  "Preparing deterministic gap previews for your top 3 matches...",
];

const ROADMAP_MESSAGES = [
  "Sequencing your missing and partial skills by priority weight...",
  "Capping weekly tasks to stay realistic within your study hours...",
  "Designing portfolio projects that directly prove your target skills...",
  "Compiling curated study search prompts — zero invented links...",
];

export function LoadingState({
  mode = "recommend",
  roleTitle,
}: LoadingStateProps) {
  const messages = mode === "roadmap" ? ROADMAP_MESSAGES : RECOMMEND_MESSAGES;
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % messages.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [messages.length]);

  return (
    <div className="space-y-6" role="status" aria-live="polite">
      <Card variant="dark" padding="lg" className="border-tangerine/40">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-panel bg-tangerine/15 border border-tangerine/40 text-tangerine">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-tangerine">
              {mode === "roadmap"
                ? `Building ${roleTitle ? `${roleTitle} ` : ""}roadmap`
                : "Analyzing your profile"}
            </p>
            <p className="font-mono text-sm text-linen">
              {messages[msgIndex]}
            </p>
          </div>
        </div>
      </Card>

      <div
        className={`grid gap-5 ${
          mode === "roadmap"
            ? "grid-cols-1 md:grid-cols-2"
            : "grid-cols-1 lg:grid-cols-3"
        }`}
      >
        {(mode === "roadmap" ? [0, 1, 2, 3] : [0, 1, 2]).map((item) => (
          <Card key={item} variant="dark" padding="md" className="space-y-4">
            <div className="flex items-center justify-between">
              <Skeleton variant="badge" className="w-16" />
              <Skeleton variant="badge" className="w-24" />
            </div>
            <Skeleton variant="line" className="h-7 w-3/4" />
            <Skeleton variant="line" className="h-4 w-full" />
            <Skeleton variant="meter" />
            <Skeleton variant="card" className="h-24" />
          </Card>
        ))}
      </div>
    </div>
  );
}
