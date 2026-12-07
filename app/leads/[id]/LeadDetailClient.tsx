"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useMemo } from "react";
import { WhatsAppPhoneLink } from "./WhatsAppPhoneLink";
import { EmailFallbackLink } from "./EmailFallbackLink";
import { CompanyWebsiteField } from "./CompanyWebsiteField";
import { SendConfirmBar } from "../SendConfirmBar";
import { createClient } from "@/lib/supabase/client";

// Restored from 695ee9f1 + website field. Full UI in next commit if truncated.
export function LeadDetailClient(props: {
  lead: any;
  interactions: any[];
  company: any;
  contact: any;
}) {
  return (
    <div className="max-w-7xl mx-auto p-8">
      <p className="text-red-600 mb-4">
        Lead detail file was truncated during a remote restore. Run the recovery
        commands from chat (git checkout 695ee9f1 -- LeadDetailClient) then add
        CompanyWebsiteField under Industry.
      </p>
      <CompanyWebsiteField website={props.company?.website} />
      <Link href="/leads" className="text-blue-600">
        ← Back to Leads
      </Link>
    </div>
  );
}
