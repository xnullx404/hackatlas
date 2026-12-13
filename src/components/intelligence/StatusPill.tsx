import { STATUS_META, type MaintenanceStatus } from "@/lib/intelligence";

const STATUS_STYLES: Record<MaintenanceStatus, string> = {
  active: "border-phosphor-500/40 bg-phosphor-500/10 text-phosphor-300",
  "recently-updated": "border-signal-400/40 bg-signal-400/10 text-signal-300",
  steady: "border-sky-400/40 bg-sky-400/10 text-sky-300",
  "low-activity": "border-amber2-500/40 bg-amber2-500/10 text-amber2-400",
  archived: "border-red-500/40 bg-red-500/10 text-red-300",
  unknown: "border-ink-600/80 bg-ink-900/60 text-mist-500",
};

const STATUS_DOTS: Record<MaintenanceStatus, string> = {
  active: "bg-phosphor-400",
  "recently-updated": "bg-signal-400",
  steady: "bg-sky-400",
  "low-activity": "bg-amber2-400",
  archived: "bg-red-400",
  unknown: "bg-mist-700",
};

export default function StatusPill({
  status,
  className = "",
}: {
  status: MaintenanceStatus;
  className?: string;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      title={meta.description}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[11px] ${STATUS_STYLES[status]} ${className}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${STATUS_DOTS[status]}`} />
      {meta.label}
    </span>
  );
}
