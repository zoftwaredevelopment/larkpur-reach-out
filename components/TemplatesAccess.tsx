"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { REPLY_TEMPLATES, type ReplyTemplate } from "@/lib/templates/replyTemplates";

export function TemplatesAccess({
  variant = "header",
}: {
  /** header = compact nav control; button = full-width mobile drawer row */
  variant?: "header" | "button";
}) {
  const [open, setOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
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

  // Same visual weight as Leads / Settings — no filled chip
  const triggerClass =
    variant === "header"
      ? "px-2.5 py-1.5 rounded-md hover:bg-[#f3f4ff] transition-colors text-sm font-medium text-[#2d2f7f]"
      : "w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#2d2f7f] hover:bg-[#f3f4ff] transition-colors";

  const modal =
    open && mounted
      ? createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="templates-title"
          >
            <div
              className="absolute inset-0 bg-black/50"
              onClick={close}
              aria-hidden
            />

            <div
              className="relative z-10 flex flex-col w-full max-w-2xl bg-white rounded-xl shadow-2xl"
              style={{
                maxHeight: "92vh",
                height: "auto",
              }}
            >
              <div className="shrink-0 border-b px-5 py-4 flex items-start justify-between gap-3 bg-white rounded-t-xl">
                <div className="min-w-0">
                  <h2
                    id="templates-title"
                    className="text-lg font-semibold text-gray-900"
                  >
                    Reply templates
                  </h2>
                  <p className="text-sm text-gray-500 mt-0.5">
                    Click Copy or the message — paste into WhatsApp or email.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  className="shrink-0 text-gray-500 hover:text-gray-800 text-sm font-medium px-3 py-1.5 rounded-md hover:bg-gray-100"
                >
                  Close
                </button>
              </div>

              <div
                className="px-4 sm:px-5 py-4 space-y-4"
                style={{
                  overflowY: "auto",
                  WebkitOverflowScrolling: "touch",
                  maxHeight: "calc(92vh - 5.5rem)",
                }}
              >
                {REPLY_TEMPLATES.map((tpl) => {
                  const isCopied = copiedId === tpl.id;
                  return (
                    <div
                      key={tpl.id}
                      className={`border rounded-lg p-4 transition-colors ${
                        isCopied
                          ? "border-green-400 bg-green-50/40"
                          : "border-gray-200"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-gray-900">
                            {tpl.title}
                          </h3>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {tpl.trigger}
                          </p>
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
                        className="w-full text-left text-sm text-gray-800 whitespace-pre-wrap break-words font-sans bg-gray-50 hover:bg-indigo-50 rounded-md p-3 border border-gray-100 cursor-pointer"
                      >
                        {tpl.body}
                      </button>
                      <p className="text-[11px] text-gray-400 mt-1.5">
                        {isCopied
                          ? "Copied to clipboard — paste anywhere"
                          : "Click the text or Copy"}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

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
      {modal}
    </>
  );
}
