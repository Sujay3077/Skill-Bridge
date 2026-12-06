import { GoogleGenAI, type Schema } from "@google/genai";
import { z } from "zod";
import type { ApiErrorCode } from "@/lib/types";

export type GeminiErrorCode = Extract<
  ApiErrorCode,
  "NO_KEY" | "RATE_LIMIT" | "BAD_OUTPUT" | "TIMEOUT" | "UNKNOWN"
>;

const STATUS_BY_CODE: Record<GeminiErrorCode, number> = {
  NO_KEY: 503,
  RATE_LIMIT: 429,
  BAD_OUTPUT: 502,
  TIMEOUT: 504,
  UNKNOWN: 500,
};

export class GeminiAppError extends Error {
  readonly code: GeminiErrorCode;
  readonly status: number;

  constructor(code: GeminiErrorCode, message: string) {
    super(message);
    this.name = "GeminiAppError";
    this.code = code;
    this.status = STATUS_BY_CODE[code];
  }
}

function getModelName(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
}

function getApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new GeminiAppError(
      "NO_KEY",
      "GEMINI_API_KEY is not configured on the server."
    );
  }
  return apiKey;
}

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

function isRateLimitError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const record = err as { status?: unknown; code?: unknown; message?: unknown };
  if (record.status === 429 || record.code === 429) return true;
  const msg = typeof record.message === "string" ? record.message : "";
  return /429|RESOURCE_EXHAUSTED|rate limit|quota/i.test(msg);
}

function isTimeoutError(err: unknown, aborted: boolean): boolean {
  if (aborted) return true;
  if (!err || typeof err !== "object") return false;
  const record = err as { name?: unknown; message?: unknown };
  if (record.name === "AbortError") return true;
  const msg = typeof record.message === "string" ? record.message : "";
  return /timed out|timeout|aborted/i.test(msg);
}

export interface GenerateJsonOptions<T> {
  systemInstruction: string;
  prompt: string;
  responseSchema: Schema;
  zodSchema: z.ZodType<T>;
  temperature?: number;
  timeoutMs?: number;
}

export async function generateJSON<T>({
  systemInstruction,
  prompt,
  responseSchema,
  zodSchema,
  temperature = 0.35,
  timeoutMs = 25000,
}: GenerateJsonOptions<T>): Promise<T> {
  const apiKey = getApiKey();
  const model = getModelName();
  const ai = new GoogleGenAI({ apiKey });

  let validationHint = "";

  // Initial attempt + 1 retry ONLY for JSON parse / Zod validation errors
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const attemptPrompt =
      attempt === 1
        ? prompt
        : `${prompt}\n\nSTRICT CORRECTION REQUIRED: Previous output was invalid (${validationHint}). Return ONLY valid JSON matching the exact schema, types, and array lengths.`;

    const controller = new AbortController();
    let timedOut = false;
    let timerId: ReturnType<typeof setTimeout> | undefined;

    try {
      const timeoutPromise = new Promise<never>((_, reject) => {
        timerId = setTimeout(() => {
          timedOut = true;
          controller.abort();
          reject(
            new GeminiAppError(
              "TIMEOUT",
              `Gemini request timed out after ${timeoutMs}ms.`
            )
          );
        }, timeoutMs);
      });

      const response = await Promise.race([
        ai.models.generateContent({
          model,
          contents: attemptPrompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema,
            temperature: attempt === 1 ? temperature : 0.1,
            abortSignal: controller.signal,
          },
        }),
        timeoutPromise,
      ]);

      const rawText = response.text;
      if (!rawText) {
        validationHint = "empty response body";
        if (attempt === 2) {
          throw new GeminiAppError(
            "BAD_OUTPUT",
            "Model returned an empty response."
          );
        }
        continue;
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(stripCodeFences(rawText));
      } catch {
        validationHint = "malformed JSON syntax";
        if (attempt === 2) {
          throw new GeminiAppError(
            "BAD_OUTPUT",
            "Model returned invalid JSON after retry."
          );
        }
        continue;
      }

      const validated = zodSchema.safeParse(parsed);
      if (validated.success) {
        return validated.data;
      }

      validationHint = validated.error.issues
        .slice(0, 4)
        .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
        .join("; ");

      if (attempt === 2) {
        throw new GeminiAppError(
          "BAD_OUTPUT",
          "Model output failed schema validation after retry."
        );
      }
    } catch (err) {
      if (err instanceof GeminiAppError) {
        throw err;
      }
      if (isRateLimitError(err)) {
        throw new GeminiAppError(
          "RATE_LIMIT",
          "Gemini API rate limit reached. Please wait a moment and try again."
        );
      }
      if (isTimeoutError(err, timedOut)) {
        throw new GeminiAppError(
          "TIMEOUT",
          `Gemini request timed out after ${timeoutMs}ms.`
        );
      }
      throw new GeminiAppError(
        "UNKNOWN",
        "Unexpected error communicating with Gemini service."
      );
    } finally {
      if (timerId !== undefined) {
        clearTimeout(timerId);
      }
    }
  }

  throw new GeminiAppError("BAD_OUTPUT", "Model output could not be validated.");
}
