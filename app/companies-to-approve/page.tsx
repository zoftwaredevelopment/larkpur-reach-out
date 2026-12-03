import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * Triage is retired: ingestion creates leads directly.
 * This route one-shots any leftover companies without leads into the pipeline, then sends you to /leads.
 */
export default async function CompaniesToApprovePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const admin = createAdminClient();

  const { data: allCompanies } = await admin
    .from("larkspur_companies")
    .select("id, industry, disapproved_at, larkspur_leads(id)");

  const pendingIds = (allCompanies || [])
    .filter((c: any) => {
      if (c.disapproved_at) return false;
      if ((c.industry || "").toLowerCase() === "recruitment") return false;
      const leads = c.larkspur_leads;
      const hasLead = Array.isArray(leads) ? leads.length > 0 : !!leads;
      return !hasLead;
    })
    .map((c: any) => c.id as string);

  if (pendingIds.length > 0) {
    // Insert in chunks to stay under payload limits
    const chunk = 100;
    for (let i = 0; i < pendingIds.length; i += chunk) {
      const slice = pendingIds.slice(i, i + chunk);
      await admin.from("larkspur_leads").insert(
        slice.map((company_id) => ({
          company_id,
          stage: "prospect",
          source: "auto_approve_backfill",
        })),
      );
    }
  }

  redirect("/leads");
}
