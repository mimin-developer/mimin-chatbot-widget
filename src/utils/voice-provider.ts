export type VoiceProvider = "openai" | "elevenlabs";

/** Sama dengan `/voice-ui`: ElevenLabs dipilih dari nama agen. Gemini ditentukan sesi realtime. */
export const pickVoiceAgent = (agents: unknown): VoiceProvider =>
  Array.isArray(agents) && agents.some((agent) => String(agent?.name ?? "").toLowerCase().includes("elevenlabs"))
    ? "elevenlabs"
    : "openai";
