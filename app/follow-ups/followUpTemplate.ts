/** Shared key for the sticky follow-up message on /follow-ups */
export const FOLLOW_UP_TEMPLATE_KEY = "larkspur_followup_template";

export function readFollowUpTemplate(): string {
  if (typeof window === "undefined") return "";
  try {
    return (localStorage.getItem(FOLLOW_UP_TEMPLATE_KEY) || "").trim();
  } catch {
    return "";
  }
}

export function writeFollowUpTemplate(text: string) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(FOLLOW_UP_TEMPLATE_KEY, text);
  } catch {
    // quota / private mode — ignore
  }
}
