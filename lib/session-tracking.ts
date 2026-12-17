/**
 * Usage telemetry hook point. The original project reported usage metadata to
 * a hosted backend; this build keeps everything local, so reports are dropped.
 * Wire this up to your own analytics if you need usage metrics.
 */
export interface UsageTelemetryPayload {
  action: "completion" | "stt_session" | "ask_mic";
  flag?: "COPILOT" | "SUMMARIZER" | "ASK_AI" | "raw" | null;
  provider: "openai" | "deepgram" | "openai_compatible";
  model: string;
  host?: string | null;
  promptChars?: number;
  responseChars?: number;
  audioSeconds?: number;
  durationMs?: number;
  status?: "ok" | "error" | "rate_limited";
  errorCode?: string | null;
  sessionId?: string | null;
  hasImage?: boolean;
  imageCount?: number;
  surface?: "full" | "compact" | "electron" | "web";
}

export function reportUsageTelemetry(_payload: UsageTelemetryPayload): void {
  /* no-op */
}
