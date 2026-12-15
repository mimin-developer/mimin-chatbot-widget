import { describe, expect, it } from "vitest";
import { pickVoiceAgent } from "../../../src/utils/voice-provider";

describe("pickVoiceAgent", () => {
  it("picks ElevenLabs when any agent name mentions it", () => {
    expect(pickVoiceAgent([{ name: "Bot" }, { name: "CS ElevenLabs" }])).toBe("elevenlabs");
  });
  it("defaults to OpenAI, also for missing names or a non-array payload", () => {
    expect(pickVoiceAgent([{ name: "Bot" }, {}])).toBe("openai");
    expect(pickVoiceAgent(undefined)).toBe("openai");
    expect(pickVoiceAgent({ name: "elevenlabs" })).toBe("openai");
  });
});
