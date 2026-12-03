"use client";

import { useEffect, useState } from "react";
import {
  readFollowUpTemplate,
  writeFollowUpTemplate,
} from "./followUpTemplate";

export function FollowUpTemplateBox() {
  const [text, setText] = useState("");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const existing = readFollowUpTemplate();
    setText(existing);
    if (existing) setSavedAt("loaded");
    setHydrated(true);
  }, []);

  const save = () => {
    writeFollowUpTemplate(text);
    setSavedAt(new Date().toLocaleTimeString());
  };

  return (
    <div className="bg-white rounded-lg shadow p-5 mb-6 border border-amber-100">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
        <div>
          <h2 className="text-base font-semibold text-gray-900">
            This week&apos;s follow-up message
          </h2>
          <p className="text-sm text-gray-600 mt-0.5">
            Paste the snippet + link (e.g. from the boss&apos;s weekly email). It stays
            until you change it. Every WhatsApp / Email on this page uses this text
            — no AI rewrite.
          </p>
        </div>
        {hydrated && savedAt && (
          <span className="text-xs text-green-700 whitespace-nowrap">
            {savedAt === "loaded" ? "Saved · ready" : `Saved ${savedAt}`}
          </span>
        )}
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={save}
        rows={6}
        placeholder={
          "Hi — quick follow-up.\n\n[snippet from this week&apos;s note]\n\nTo read more, click here: https://…\n\n— Larkspur"
        }
        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-400"
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={save}
          className="px-4 py-2 bg-amber-600 text-white text-sm font-medium rounded hover:bg-amber-700"
        >
          Save message
        </button>
        <button
          type="button"
          onClick={() => {
            setText("");
            writeFollowUpTemplate("");
            setSavedAt(null);
          }}
          className="px-3 py-2 text-sm text-gray-600 hover:underline"
        >
          Clear
        </button>
        <p className="text-xs text-gray-500">
          Stored in this browser until you edit or clear it. Update once when the
          weekly email changes.
        </p>
      </div>
    </div>
  );
}
