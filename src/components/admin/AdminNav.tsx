"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/tools", label: "Tools" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/submissions", label: "Submissions" },
];

export default function AdminNav({ demo }: { demo: boolean }) {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/admin/login") return null;

  async function signOut() {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
      <nav className="flex flex-wrap gap-1.5">
        {LINKS.map((link) => {
          const active =
            link.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3.5 py-2 font-mono text-[13px] transition ${
                active
                  ? "bg-phosphor-500 font-semibold text-ink-950"
                  : "border border-ink-600 bg-ink-850 text-mist-300 hover:border-phosphor-500/50 hover:text-phosphor-300"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
      {!demo && (
        <button type="button" onClick={signOut} className="btn-ghost px-4 py-2">
          Sign out
        </button>
      )}
    </div>
  );
}
