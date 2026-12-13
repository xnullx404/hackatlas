import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";

/** Consistent homepage section header: numbered eyebrow, title, optional link. */
export default function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  link,
}: {
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  link?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <p className="eyebrow">
          {index} / {eyebrow}
        </p>
        <h2 className="heading mt-2 text-3xl sm:text-4xl">{title}</h2>
        {description && (
          <p className="mt-3 text-sm leading-relaxed text-mist-400 sm:text-base">
            {description}
          </p>
        )}
      </div>
      {link && (
        <Link
          href={link.href}
          className="group inline-flex shrink-0 items-center gap-1.5 font-mono text-sm text-mist-300 transition hover:text-phosphor-300"
        >
          {link.label}
          <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
