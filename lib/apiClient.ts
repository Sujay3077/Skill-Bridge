import type { ApiErrorCode, ApiErrorResponse } from "@/lib/types";

export class ClientApiError extends Error {
  readonly code: ApiErrorCode;

  constructor(code: ApiErrorCode, message?: string) {
    super(message ?? code);
    this.name = "ClientApiError";
    this.code = code;
  }
}

export const CLIENT_TIMEOUT_MS = 30_000;

export async function postJsonWithTimeout<T>(
  url: string,
  body: unknown,
  options?: {
    timeoutMs?: number;
    signal?: AbortSignal;
  }
): Promise<T> {
  const timeoutMs = options?.timeoutMs ?? CLIENT_TIMEOUT_MS;
  const externalSignal = options?.signal;
  const controller = new AbortController();

  let timedOut = false;
  let abortedExternally = false;

  const onExternalAbort = () => {
    abortedExternally = true;
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      abortedExternally = true;
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  const timerId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      let payload: Partial<ApiErrorResponse> = {};
      try {
        payload = (await response.json()) as ApiErrorResponse;
      } catch {
        // ignore invalid error body
      }
      throw new ClientApiError(
        payload.code ?? "UNKNOWN",
        payload.error ?? `Request failed with HTTP ${response.status}.`
      );
    }

    return (await response.json()) as T;
  } catch (err) {
    if (err instanceof ClientApiError) {
      throw err;
    }
    if (abortedExternally) {
      throw err;
    }
    if (timedOut) {
      throw new ClientApiError(
        "TIMEOUT",
        "Request timed out after 30 seconds. Please try again or load instant demo mode."
      );
    }
    throw new ClientApiError(
      "UNKNOWN",
      err instanceof Error ? err.message : "Network request failed."
    );
  } finally {
    window.clearTimeout(timerId);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}
