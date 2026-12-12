/**
 * Inline SVG icon set — consistent 24px stroke icons (1.7 stroke, round caps).
 * Category icons keyed by slug; unknown slugs fall back to a compass.
 */

type IconProps = { className?: string };

function base(props: IconProps) {
  return {
    className: props.className ?? "h-5 w-5",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
}

export function CompassIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5z" />
      <circle cx="12" cy="12" r="0.5" fill="currentColor" />
    </svg>
  );
}

export function CrosshairIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="7" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function RadarIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 12 19 5" />
      <path d="M20.2 15.5A9 9 0 1 1 8.5 3.8" />
      <path d="M16.6 13.4A5 5 0 1 1 10.6 7.4" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="16" cy="9" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function GlobeIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z" />
    </svg>
  );
}

export function NetworkIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="5" r="2.4" />
      <circle cx="5" cy="19" r="2.4" />
      <circle cx="19" cy="19" r="2.4" />
      <path d="M12 7.4 6.2 16.8M12 7.4l5.8 9.4M7.4 19h9.2" />
    </svg>
  );
}

export function KeyIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="8" cy="15" r="4.5" />
      <path d="m11.2 11.8 8.3-8.3M17 6l3 3M14 9l2.4 2.4" />
    </svg>
  );
}

export function WifiIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M2.5 9a15 15 0 0 1 19 0M5.5 12.5a10.5 10.5 0 0 1 13 0M8.6 16a6 6 0 0 1 6.8 0" />
      <circle cx="12" cy="19.4" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FingerprintIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5.5 10.5a6.5 6.5 0 0 1 13 0c0 3-.5 5.5-1.5 8" />
      <path d="M8.5 10.8a3.5 3.5 0 0 1 7 0c0 2.8-.3 5.4-1 7.7" />
      <path d="M12 11v3c0 2.5-.4 4.8-1.2 7" />
      <path d="M4 13c-.2 2.6.2 5 1.2 7" />
    </svg>
  );
}

export function SwordIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 20 16.5 7.5" />
      <path d="M14 4l6 6-3.5.5L14 8z" />
      <path d="m13 11 2.5-2.5M5.5 15.5 8.5 18.5M3 21l1.8-1.8" />
    </svg>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 3 5 5.6v5.2c0 4.6 3 7.9 7 9.7 4-1.8 7-5.1 7-9.7V5.6z" />
      <path d="m9 11.6 2.2 2.2L15.4 9.6" />
    </svg>
  );
}

export function BookIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.7A1.7 1.7 0 0 0 5 19.7z" />
      <path d="M5 19.5A1.5 1.5 0 0 1 6.5 18H19v3H6.5A1.5 1.5 0 0 1 5 19.5Z" />
      <path d="M9 7.5h6" />
    </svg>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <svg
      className={props.className ?? "h-3.5 w-3.5"}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.4l-5.8 3-1.1-6.4L.4 9.4l6.5-.9z" />
    </svg>
  );
}

export function BookmarkIcon({
  filled,
  className,
}: IconProps & { filled?: boolean }) {
  return (
    <svg
      className={className ?? "h-4 w-4"}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6.5 3.5h11V21L12 16.8 6.5 21z" />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 5 5" />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M4 12h15M13.5 6l6 6-6 6" />
    </svg>
  );
}

export function ArrowUpRightIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M6 18 18 6M9 6h9v9" />
    </svg>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="m4.5 12.5 5 5L19.5 7" />
    </svg>
  );
}

export function TerminalIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
      <path d="m7 9.5 3 2.5-3 2.5M12.5 15H17" />
    </svg>
  );
}

export function WarningIcon(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path d="M12 4 2.8 20h18.4z" />
      <path d="M12 10v4.5" />
      <circle cx="12" cy="17.2" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function GithubIcon(props: IconProps) {
  return (
    <svg
      className={props.className ?? "h-4 w-4"}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.53-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.19-1.49 3.15-1.18 3.15-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 1.28.41.36.78 1.06.78 2.14v3.17c0 .3.2.66.8.55A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

const CATEGORY_ICONS: Record<string, (props: IconProps) => React.ReactNode> = {
  "recon-osint": RadarIcon,
  "web-testing": GlobeIcon,
  network: NetworkIcon,
  "password-auditing": KeyIcon,
  wireless: WifiIcon,
  forensics: FingerprintIcon,
  "exploitation-frameworks": SwordIcon,
  defensive: ShieldIcon,
  resources: BookIcon,
};

/** Per-category accent hues (text / border / tile background classes). */
export const CATEGORY_ACCENTS: Record<
  string,
  { text: string; tile: string; ring: string }
> = {
  "recon-osint": {
    text: "text-signal-300",
    tile: "border-signal-400/30 bg-signal-400/10",
    ring: "group-hover:border-signal-400/50",
  },
  "web-testing": {
    text: "text-phosphor-300",
    tile: "border-phosphor-500/30 bg-phosphor-500/10",
    ring: "group-hover:border-phosphor-500/50",
  },
  network: {
    text: "text-violet-300",
    tile: "border-violet-400/30 bg-violet-400/10",
    ring: "group-hover:border-violet-400/50",
  },
  "password-auditing": {
    text: "text-amber2-400",
    tile: "border-amber2-500/30 bg-amber2-500/10",
    ring: "group-hover:border-amber2-500/50",
  },
  wireless: {
    text: "text-sky-300",
    tile: "border-sky-400/30 bg-sky-400/10",
    ring: "group-hover:border-sky-400/50",
  },
  forensics: {
    text: "text-teal-300",
    tile: "border-teal-400/30 bg-teal-400/10",
    ring: "group-hover:border-teal-400/50",
  },
  "exploitation-frameworks": {
    text: "text-red-300",
    tile: "border-red-400/30 bg-red-400/10",
    ring: "group-hover:border-red-400/50",
  },
  defensive: {
    text: "text-emerald-300",
    tile: "border-emerald-400/30 bg-emerald-400/10",
    ring: "group-hover:border-emerald-400/50",
  },
  resources: {
    text: "text-orange-300",
    tile: "border-orange-400/30 bg-orange-400/10",
    ring: "group-hover:border-orange-400/50",
  },
};

export function categoryAccent(slug: string) {
  return (
    CATEGORY_ACCENTS[slug] ?? {
      text: "text-phosphor-300",
      tile: "border-phosphor-500/30 bg-phosphor-500/10",
      ring: "group-hover:border-phosphor-500/50",
    }
  );
}

export function CategoryIcon({
  slug,
  className,
}: {
  slug: string;
  className?: string;
}) {
  const Icon = CATEGORY_ICONS[slug] ?? CompassIcon;
  return <>{Icon({ className })}</>;
}
