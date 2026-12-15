/** Values saved by the Website settings form before the visitor chose a language. */
const savedDefaults = {
  assistantName: ["Mimin Assistant", "Asisten Mimin"],
  assistantDescription: ["24/7 Virtual Assistant", "Asisten virtual 24/7"],
  footer: ["Powered by Mimin", "Didukung oleh Mimin"],
  greetingTitle: ["Hello! 👋", "Halo! 👋"],
  greetingDescription: ["How can we help you?", "Ada yang bisa kami bantu?"],
} as const;

export function localizeSavedDefault(
  value: string | undefined,
  field: keyof typeof savedDefaults,
  translated: string,
): string | undefined {
  return value && savedDefaults[field].some((candidate) => candidate === value)
    ? translated
    : value;
}
