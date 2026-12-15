export const GREETING_LAYOUTS = ["sheet", "centered", "split", "minimal"] as const;
export type GreetingLayout = (typeof GREETING_LAYOUTS)[number];

export const shouldShowCounter = (length: number, max: number): boolean => length > max * 0.8;

export const resolveGreetingLayout = (value?: string): GreetingLayout =>
  (GREETING_LAYOUTS as readonly string[]).includes(value ?? "") ? (value as GreetingLayout) : "sheet";
