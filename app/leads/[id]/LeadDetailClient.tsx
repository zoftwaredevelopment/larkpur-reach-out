"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useMemo } from "react";
import { WhatsAppPhoneLink } from "./WhatsAppPhoneLink";
import { EmailFallbackLink } from "./EmailFallbackLink";
import { SendConfirmBar } from "../SendConfirmBar";
import { createClient } from "@/lib/supabase/client";

interface LeadDetailProps {
  lead: any;
  interactions: any[];
  company: any;
  contact: any;
}

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, "0");
    const min = String(d.getMinutes()).padStart(2, "0");
    return `${dd}/${mm}/${yyyy}, ${hh}:${min}`;
  } catch {
    return "";
  }
}

function formatNaira(n: number | null | undefined) {
  if (n == null || isNaN(Number(n))) return "—";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(n));
}

function formatDateInput(iso: string | null | undefined) {
  if (!iso) return "";
  try {
    return new Date(iso).toISOString().slice(0, 10);
  } catch {
    return "";
  }
}

const BLOCKED_BUBBLE_PHRASES = [
  "follow-up sent",
  "follow up sent",
  "email sent",
  "whatsapp message sent",
  "whatsapp reply received",
  "message sent",
  "15-minute scoping call",
  "scoping call completed",
];

export function LeadDetailClient({
  lead: initialLead,
  interactions: initialInteractions,
  company: initialCompany,
  contact: initialContact,
}: LeadDetailProps) {
  const router = useRouter();
  const supabase = createClient();

  const [lead, setLead] = useState(initialLead);
  const [company, setCompany] = useState(
    initialCompany || initialLead?.larkspur_companies || {}
  );
  const [contact, setContact] = useState(
    initialContact || initialLead?.larkspur_contacts || {}
  );
  const [interactions, setInteractions] = useState(initialInteractions || []);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    years_established: company?.years_established ?? "",
    monthly_salary: company?.monthly_salary ?? "",
    potential_talent: company?.potential_talent ?? "",
    touch_point: company?.touch_point ?? "",
    company_notes: company?.notes ?? "",
    contact_name: contact?.name ?? "",
    contact_role: contact?.role ?? "",
    contact_phone: contact?.phone || company?.phone || "",
    contact_email: contact?.email ?? "",
    is_decision_maker: contact?.is_decision_maker ? "Y" : "N",
    linkedin_url: contact?.linkedin_url ?? "",
    stage: lead?.stage ?? "prospect",
    last_contacted_at: formatDateInput(lead?.last_contacted_at),
    objections: lead?.objections ?? "",
    next_action: lead?.next_action ?? "",
    lead_notes: lead?.notes ?? "",
  });

  const computedDealValue = useMemo(() => {
    const salary = parseFloat(String(form.monthly_salary).replace(/,/g, ""));
    if (!salary || isNaN(salary)) return null;
    return Math.round(0.15 * salary * 12);
  }, [form.monthly_salary]);

  const [generating, setGenerating] = useState(false);
  const [generatedMessage, setGeneratedMessage] = useState<string | null>(null);
  const [messageError, setMessageError] = useState<string | null>(null);

  const [pendingSend, setPendingSend] = useState<{
    channel: "whatsapp" | "email";
    text: string;
  } | null>(null);

  const [historyMode, setHistoryMode] = useState<"whatsapp" | "email">("whatsapp");
  const [emailSpeaker, setEmailSpeaker] = useState<"larkspur" | "client">("client");
  const [chatHistoryInput, setChatHistoryInput] = useState("");
  const [chatHistorySaving, setChatHistorySaving] = useState(false);
  const [chatHistoryResult, setChatHistoryResult] = useState<{
    added: number;
    total: number;
    already: number;
  } | null>(null);

  const unansweredOutboundCount = useMemo(() => {
    const outbound = interactions.filter((i) => {
      const t = (i.type || "").toLowerCase();
      return t === "whatsapp_sent" || t === "email" || t === "call";
    });
    const hasClient = interactions.some((i) => {
      const t = (i.type || "").toLowerCase();
      return t === "whatsapp_reply" || i.notes === "email_client_paste";
    });
    if (hasClient) return 0;
    return outbound.length;
  }, [interactions]);

  const updateForm = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // CONTINUED_IN_PART2 - this is incomplete if truncated
  return (
    <div className="max-w-7xl mx-auto p-8">
      <p>Loading full detail…</p>
      <Link href="/leads">Back</Link>
    </div>
  );
}
