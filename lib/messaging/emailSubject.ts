/** Build a mailto subject that is specific enough to not look like spam. */
export function buildOutreachEmailSubject(opts: {
  companyName?: string | null;
  contactName?: string | null;
  stage?: "initial" | "follow_up_1" | "follow_up_2" | "follow_up_3" | string;
  isFollowUpTemplate?: boolean;
}): string {
  const company = (opts.companyName || "").trim();
  const contact = (opts.contactName || "").trim().split(/\s+/)[0] || "";
  const stage = opts.stage || "initial";
  const isFu =
    opts.isFollowUpTemplate ||
    stage === "follow_up_1" ||
    stage === "follow_up_2" ||
    stage === "follow_up_3";

  if (isFu) {
    if (company && contact) return `${contact} — following up on hiring at ${company}`;
    if (company) return `Following up — hiring support for ${company}`;
    return "Following up on hiring support — Larkspur";
  }

  if (company && contact) {
    return `${contact}, hiring support for ${company}`;
  }
  if (company) {
    return `Hiring support for ${company} — sales, CS & admin`;
  }
  return "Hiring support — sales, CS & admin roles";
}
