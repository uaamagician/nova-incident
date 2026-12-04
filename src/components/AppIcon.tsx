import { AppId } from "@/lib/types";

const BASE = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const PATHS: Record<AppId, React.ReactNode> = {
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="1.5" />
      <path d="M4 7l8 6 8-6" />
    </>
  ),
  browser: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17" />
      <path d="M12 3.5c2.6 2.3 4 5.3 4 8.5s-1.4 6.2-4 8.5c-2.6-2.3-4-5.3-4-8.5s1.4-6.2 4-8.5z" />
    </>
  ),
  notes: (
    <>
      <path d="M6 3.5h9l3 3V20a0.5 0.5 0 01-0.5 0.5h-11.5a0.5 0.5 0 01-0.5-0.5V4a0.5 0.5 0 01.5-0.5z" />
      <path d="M15 3.5V6a0.5 0.5 0 00.5.5H18" />
      <path d="M8 11h8M8 14.5h8M8 17.5h5" />
    </>
  ),
  terminal: (
    <>
      <rect x="3" y="4.5" width="18" height="15" rx="1.5" />
      <path d="M7 9.5l3.5 3-3.5 3" />
      <path d="M13 15.5h4" />
    </>
  ),
  assistant: (
    <>
      <rect x="5" y="8" width="14" height="10.5" rx="3" />
      <path d="M12 8V5" />
      <circle cx="12" cy="4" r="1" />
      <circle cx="9.5" cy="13" r="1" />
      <circle cx="14.5" cy="13" r="1" />
      <path d="M9.5 16.5h5" />
      <path d="M3 11.5v3M21 11.5v3" />
    </>
  ),
  folder: (
    <>
      <path d="M3.5 6.5a1 1 0 011-1h5l1.6 2h8.4a1 1 0 011 1v9.5a1 1 0 01-1 1h-15a1 1 0 01-1-1v-11.5z" />
    </>
  ),
  trash: (
    <>
      <path d="M5 7.5h14" />
      <path d="M9.5 7.5V5.5a1 1 0 011-1h3a1 1 0 011 1v2" />
      <path d="M6.5 7.5l0.8 11a1 1 0 001 0.9h7.4a1 1 0 001-0.9l0.8-11" />
      <path d="M10 11v5M14 11v5" />
    </>
  ),
  wallet: (
    <>
      <path d="M3.5 7.5a1.5 1.5 0 011.5-1.5h12a1.5 1.5 0 011.5 1.5v9.5a1.5 1.5 0 01-1.5 1.5H5a1.5 1.5 0 01-1.5-1.5v-9.5z" />
      <path d="M15.5 12.5h3.5v3h-3.5a1.5 1.5 0 010-3z" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6" />
    </>
  ),
};

export default function AppIcon({ id, className }: { id: AppId; className?: string }) {
  return (
    <svg {...BASE} className={className} aria-hidden>
      {PATHS[id]}
    </svg>
  );
}
