import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Soft-disqualify leads with no contact path: no phone, no email, no website.
 * Also marks the company disapproved so re-ingest will not resurrect them.
 */
export async function disqualifyUnreachableLeads(): Promise<number> {
  const admin = createAdminClient();
  const { data: openLeads } = await admin
    .from("larkspur_leads")
    .select(
      "id, company_id, larkspur_companies(phone, website), larkspur_contacts(phone, email)"
    )
    .neq("stage", "disqualified");

  const now = new Date().toISOString();
  let disqualified = 0;

  for (const lead of openLeads || []) {
    const company = Array.isArray((lead as any).larkspur_companies)
      ? (lead as any).larkspur_companies[0]
      : (lead as any).larkspur_companies;
    const contact = Array.isArray((lead as any).larkspur_contacts)
      ? (lead as any).larkspur_contacts[0]
      : (lead as any).larkspur_contacts;
    const phone = (contact?.phone || company?.phone || "").trim();
    const email = (contact?.email || "").trim();
    const website = (company?.website || "").trim();
    if (phone || email || website) continue;

    await admin
      .from("larkspur_leads")
      .update({ stage: "disqualified", updated_at: now })
      .eq("id", lead.id);
    if (lead.company_id) {
      await admin
        .from("larkspur_companies")
        .update({
          disapproved_at: now,
          notes: "Auto-disapproved: no phone, email, or website",
        })
        .eq("id", lead.company_id);
    }
    disqualified++;
  }

  return disqualified;
}
