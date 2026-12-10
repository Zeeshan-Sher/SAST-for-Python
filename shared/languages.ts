export const LANGUAGES = ["python", "java", "javascript"] as const;
export type Language = (typeof LANGUAGES)[number];