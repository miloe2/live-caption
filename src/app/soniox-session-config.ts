import type { SttSessionConfig } from "@soniox/client";
import type { CaptionMode } from "./live-caption-types";

export function createSessionConfig(mode: CaptionMode): SttSessionConfig {
  return {
    model: "stt-rt-v5",
    language_hints: [mode === "en-ko" ? "en" : "ko"],
    language_hints_strict: true,
    enable_endpoint_detection: true,
    max_endpoint_delay_ms: 1500,
    endpoint_sensitivity: 0,
    context: {
      general: [
        {
          key: "domain",
          value: "Korean TV drama dialogue",
        },
      ],
    },
    translation:
      mode === "en-ko"
        ? { type: "one_way", target_language: "ko" }
        : { type: "one_way", target_language: "en" },
  };
}
