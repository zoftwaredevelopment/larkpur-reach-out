/** Shared reply templates for all business-dev users (code-sourced so everyone sees the same copy). */

export type ReplyTemplate = {
  id: string;
  title: string;
  /** Short label on the button list */
  trigger: string;
  body: string;
};

export const REPLY_TEMPLATES: ReplyTemplate[] = [
  {
    id: "not_interested",
    title: "Not interested",
    trigger: "Customer says they are not interested",
    body: `Thanks for responding. In the meantime, you can join our network where we share insights on hiring that help businesses building and managing teams.\nhttps://www.larkspurresourcing.com/blog`,
  },
  {
    id: "price",
    title: "Pricing",
    trigger: "Customer asks for price",
    body: `Our costs for filling a role are simple…\n\n15% - 20% of the role’s Gross Annual Salary depending on the salary range.\n\nThis includes 3-5 candidate profiles and a free replacement.\n\nExtra profiles, verification checks, and employment documentation come at an additional fee.\n\nAn engagement fee is expected before we proceed and credited towards the final fee after successful placement.\n\nThese are all outlined in an SLA document shared after the call and before we proceed.`,
  },
  {
    id: "process",
    title: "Process",
    trigger: "Customer asks for process",
    body: `Here’s how our process works:\n\nWe start with a no-obligation clarity call to understand your business needs and the role you’re looking to fill.\n\nNext, we prepare a tailored resourcing plan and service-level agreement (SLA) for your approval.\n\nWe require an engagement fee, which will be credited toward the final professional fee.\n\nOnce you approve the plan/ SLA and pay the engagement fee, we’ll launch the advertisement and begin shortlisting candidates.\n\nWe’ll then present the profiles of 3-5 of the strongest candidates for your consideration.\n\nYou’ll interview the shortlisted candidates and select the best fit for the role. From there, you can issue an offer letter and onboard your chosen candidate according to your company’s policies.\n\nWe also offer a free replacement.`,
  },
];
