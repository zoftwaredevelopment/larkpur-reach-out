"use client";

export function CompanyWebsiteField({ website }: { website?: string | null }) {
  if (!website?.trim()) {
    return (
      <div>
        <p className="text-gray-500 mb-1">Website</p>
        <p className="text-lg font-medium text-gray-400">—</p>
      </div>
    );
  }
  const href = website.startsWith("http") ? website : `https://${website}`;
  return (
    <div>
      <p className="text-gray-500 mb-1">Website</p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-lg font-medium text-blue-600 hover:underline break-all"
      >
        {website}
      </a>
    </div>
  );
}
