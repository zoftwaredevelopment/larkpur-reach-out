"use client";

import { useCallback, useEffect, useState } from "react";
import { REPLY_TEMPLATES, type ReplyTemplate } from "@/lib/templates/replyTemplates";

export function TemplatesAccess({
  variant = "header",
}: {
  /** header = compact nav control; button = page action style */
  variant?: "header" | "button";
}) {
  const [open, setOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const copyTemplate = async (tpl: ReplyTemplate) => {
    try {
      await navigator.clipboard.writeText(tpl.body);
      setCopiedId(tpl.id);
      window.setTimeout(() => setCopiedId((id) => (id === tpl.id ? null : id)), 2000);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = tpl.body;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        setCopiedId(tpl.id);
        window.setTimeout(() => setCopiedId((id) => (id === tpl.id ? null : id)), 2000);
      } finally {
        document.body.removeChild(ta);
      }
    }
  };

  const triggerClass =
    variant === "header"
      ? "px-2.5 py-1.5 rounded-md hover:bg-[#f3f4ff] transition-colors text-sm font-medium text-[#2d2f7f]"
      : "px-4 py-2 bg-indigo-50 text-indigo-900 rounded hover:bg-indigo-100 text-sm font-medium border border-indigo-200";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={triggerClass}
        title="Shared reply templates"
      >
        Templates
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="templates-title"
        >
          <div className="absolute inset-0 bg-black/40" onClick={close} aria-hidden />
          <div className="relative z-10 w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-xl shadow-xl">
            <div className="sticky top-0 bg-white border-b px-5 py-4 flex items-start justify-between gap-3 z-10">
              <div>
                <h2 id="templates-title" className="text-lg font-semibold text-gray-900">
                  Reply templates
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Click Copy or the message text — then paste into WhatsApp or email.
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                className="text-gray-500 hover:text-gray-800 text-sm font-medium px-2 py-1"
              >
                Close
              </button>
            </div>

            <div className="p-5 space-y-4">
              {REPLY_TEMPLATES.map((tpl) => {
                const isCopied = copiedId === tpl.id;
                return (
                  <div
                    key={tpl.id}
                    className={`border rounded-lg p-4 transition-colors ${
                      isCopied
                        ? "border-green-400 bg-green-50/40"
                        : "border-gray-200 hover:border-indigo-200"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="font-semibold text-gray-900">{tpl.title}</h3>
                        <p className="text-xs text-gray-500 mt-0.5">{tpl.trigger}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyTemplate(tpl)}
                        className={`px-3 py-1.5 rounded text-sm font-medium shrink-0 ${
                          isCopied
                            ? "bg-green-600 text-white"
                            : "bg-indigo-600 text-white hover:bg-indigo-700"
                        }`}
                      >
                        {isCopied ? "Copied ✓" : "Copy"}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyTemplate(tpl)}
                      title="Click to copy"
                      className="w-full text-left text-sm text-gray-800 whitespace-pre-wrap font-sans bg-gray-50 hover:bg-indigo-50 rounded-md p-3 border border-gray-100 hover:border-indigo-200 cursor-pointer transition-colors"
                    >
                      {tpl.body}
                    </button>
                    <p className="text-[11px] text-gray-400 mt-1.5">
                      {isCopied ? "Copied to clipboard — paste anywhere" : "Click the text or Copy"}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
