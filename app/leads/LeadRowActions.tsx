"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { buildWhatsAppUrl } from "@/lib/messaging/whatsapp";
import { buildOutreachEmailSubject } from "@/lib/messaging/emailSubject";
import { SendConfirmBar } from "./SendConfirmBar";
import { readFollowUpTemplate } from "@/app/follow-ups/followUpTemplate";

export function LeadRowActions({
  leadId,
  phone,
  email,
  companyName,
  contactName,
  messageStage = "initial",
  useFollowUpTemplate = false,
}: {
  leadId: string;
  phone?: string | null;
  email?: string | null;
  companyName?: string | null;
  contactName?: string | null;
  messageStage?: "initial" | "follow_up_1" | "follow_up_2" | "follow_up_3";
  useFollowUpTemplate?: boolean;
}) {
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<{
    channel: "whatsapp" | "email";
    text: string;
  } | null>(null);

  const phoneTrim = (phone || "").trim();
  const emailTrim = (email || "").trim();

  const generateDraft = async (): Promise<string | null> => {
    if (useFollowUpTemplate) {
      const fixed = readFollowUpTemplate();
      if (!fixed) {
        throw new Error(
          "Paste & save this week’s follow-up message in the box above first"
        );
      }
      return fixed;
    }

    const res = await fetch("/api/generate-message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lead_id: leadId, stage: messageStage }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Failed to generate message");
    }
    const data = await res.json();
    const content = data.message?.content?.trim() || data.content?.trim();
    if (!content) throw new Error("Empty message returned");
    return content;
  };

  const openWhatsApp = async (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!phoneTrim || preparing) return;

    setError(null);
    setPreparing(true);

    const chatWindow = window.open("about:blank", "_blank");
    if (chatWindow) {
      chatWindow.opener = null;
      chatWindow.document.title = "Preparing WhatsApp…";
      chatWindow.document.body.innerHTML =
        '<p style="font:14px system-ui;padding:24px">Preparing message…</p>';
    }

    try {
      const draft = await generateDraft();
      if (!draft) {
        chatWindow?.close();
        return;
      }

      const chatUrl = buildWhatsAppUrl(phoneTrim, draft);
      if (!chatUrl) {
        chatWindow?.close();
        setError("This phone number cannot be used in a wa.me link.");
        return;
      }

      setPending({ channel: "whatsapp", text: draft });

      if (chatWindow && !chatWindow.closed) {
        chatWindow.location.href = chatUrl;
      } else {
        window.open(chatUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err: any) {
      chatWindow?.close();
      setError(err?.message || "Could not prepare WhatsApp");
    } finally {
      setPreparing(false);
    }
  };

  const openEmail = async (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!emailTrim || preparing) return;

    setError(null);
    setPreparing(true);

    try {
      const draft = await generateDraft();
      if (!draft) return;

      const subject = buildOutreachEmailSubject({
        companyName,
        contactName,
        stage: messageStage,
        isFollowUpTemplate: useFollowUpTemplate,
      });
      const href = `mailto:${encodeURIComponent(emailTrim)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(draft)}`;
      setPending({ channel: "email", text: draft });
      window.location.href = href;
    } catch (err: any) {
      setError(err?.message || "Could not prepare email");
    } finally {
      setPreparing(false);
    }
  };

  return (
    <div className="space-y-2 min-w-[160px]" onClick={(e) => e.stopPropagation()}>
      <div className="flex flex-wrap items-center gap-2">
        {phoneTrim ? (
          <button
            type="button"
            onClick={openWhatsApp}
            disabled={preparing}
            className="px-2.5 py-1 text-xs font-medium rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
            title={
              useFollowUpTemplate
                ? "Open WhatsApp with this week’s saved message"
                : "Generate message and open WhatsApp"
            }
          >
            {preparing ? "…" : "WhatsApp"}
          </button>
        ) : (
          <span className="text-xs text-gray-400">No phone</span>
        )}
        {emailTrim ? (
          <button
            type="button"
            onClick={openEmail}
            disabled={preparing}
            className="px-2.5 py-1 text-xs font-medium rounded bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50"
            title={
              useFollowUpTemplate
                ? "Open email with this week’s saved message"
                : "Generate message and open mail client"
            }
          >
            Email
          </button>
        ) : (
          <Link
            href={`/leads/${leadId}`}
            className="px-2.5 py-1 text-xs font-medium rounded border border-purple-200 text-purple-700 hover:bg-purple-50"
            title="No email on file — open lead to add one from their website"
          >
            Add email
          </Link>
        )}
      </div>
      {error && <p className="text-xs text-red-600 max-w-[220px]">{error}</p>}
      {pending && (
        <SendConfirmBar
          leadId={leadId}
          channel={pending.channel}
          messageText={pending.text}
          onDone={() => setPending(null)}
          onDismiss={() => setPending(null)}
        />
      )}
    </div>
  );
}
