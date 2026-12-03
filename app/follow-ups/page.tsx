import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { MarkFollowedUpButton } from "./MarkFollowedUpButton";
import { LeadRowActions } from "@/app/leads/LeadRowActions";
import { FollowUpTemplateBox } from "./FollowUpTemplateBox";

export const dynamic = "force-dynamic";

const stageColors: Record<string, string> = {
  prospect: "bg-gray-100 text-gray-800",
  contacted: "bg-blue-100 text-blue-800",
  replied: "bg-green-100 text-green-800",
  meeting: "bg-purple-100 text-purple-800",
  client: "bg-emerald-100 text-emerald-800",
  disqualified: "bg-red-100 text-red-800",
  unreachable: "bg-orange-100 text-orange-800",
};

function firstRel<T>(rel: T | T[] | null | undefined): T | null {
  if (rel == null) return null;
  return Array.isArray(rel) ? rel[0] ?? null : rel;
}

function formatDate(iso: string | null) {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  } catch {
    return "—";
  }
}

export default async function FollowUpsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const { data: leads } = await supabase
    .from("larkspur_leads")
    .select(
      "id, stage, next_follow_up_at, last_contacted_at, larkspur_companies(name, industry, city, phone), larkspur_contacts(name, role, phone, email)"
    )
    .neq("stage", "disqualified")
    .neq("stage", "client")
    .neq("stage", "unreachable")
    .not("next_follow_up_at", "is", null)
    .lte("next_follow_up_at", endOfToday.toISOString())
    .order("next_follow_up_at", { ascending: true });

  const rows = leads || [];

  return (
    <div className="max-w-7xl mx-auto p-8">
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Follow-ups Needed</h1>
          <p className="text-gray-600 mt-1">
            {rows.length} lead{rows.length === 1 ? "" : "s"} due now (7+ days since last
            send)
          </p>
        </div>
        <div className="flex flex-wrap gap-3 items-center">
          <Link
            href="/companies-to-approve"
            className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
          >
            Triage new companies
          </Link>
          <Link href="/settings" className="text-sm text-green-700 hover:text-green-900 font-medium">
            Run ingestion
          </Link>
          <Link href="/leads" className="text-blue-600 hover:text-blue-800 font-medium">
            ← Back to Leads
          </Link>
        </div>
      </div>

      <FollowUpTemplateBox />

      {rows.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-green-600 mb-4">No follow-ups needed right now</p>
          <p className="text-sm text-gray-500 mb-4">
            Leads reappear here 7 days after you last sent or logged outreach.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/leads" className="text-blue-600 hover:text-blue-800 font-medium">
              View Leads →
            </Link>
            <Link
              href="/companies-to-approve"
              className="text-indigo-600 hover:text-indigo-800 font-medium"
            >
              Approve triage →
            </Link>
            <Link href="/settings" className="text-green-700 hover:text-green-900 font-medium">
              Run ingestion →
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow">
          <div className="overflow-x-auto">
            <table className="min-w-[1000px] w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                    Company
                  </th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                    Industry
                  </th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">City</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Stage</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Due</th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                    Outreach
                  </th>
                  <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {rows.map((lead: any) => {
                  const company = firstRel(lead.larkspur_companies);
                  const contact = firstRel(lead.larkspur_contacts);
                  const phone = contact?.phone || company?.phone || null;
                  const email = contact?.email || null;
                  return (
                    <tr key={lead.id} className="hover:bg-amber-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          href={`/leads/${lead.id}`}
                          className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {company?.name || "—"}
                        </Link>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{contact?.name || "—"}</div>
                        <div className="text-sm text-gray-500">{contact?.role || "—"}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {company?.industry || "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {company?.city || "—"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${
                            stageColors[lead.stage] || "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {lead.stage === "meeting" ? "met" : lead.stage}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-800 font-medium">
                        {formatDate(lead.next_follow_up_at)}
                      </td>
                      <td className="px-6 py-4 align-top">
                        <LeadRowActions
                          leadId={lead.id}
                          phone={phone}
                          email={email}
                          useFollowUpTemplate
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <MarkFollowedUpButton leadId={lead.id} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
