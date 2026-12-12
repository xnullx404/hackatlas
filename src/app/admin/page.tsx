import Link from "next/link";
import AccessDenied from "@/components/admin/AccessDenied";
import DemoNotice from "@/components/admin/DemoNotice";
import { isAdminServer } from "@/lib/auth-server";
import { getCategories, getTools } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { formatStars } from "@/lib/types";

export default async function AdminDashboardPage() {
  if (!isSupabaseConfigured) return <DemoNotice />;
  if (!(await isAdminServer())) return <AccessDenied />;

  const [tools, categories] = await Promise.all([getTools(), getCategories()]);
  const supabase = await createClient();
  let pending = 0;
  if (supabase) {
    const { count } = await supabase
      .from("submissions")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending");
    pending = count ?? 0;
  }
  const featured = tools.filter((t) => t.featured).length;
  const totalStars = tools.reduce((s, t) => s + t.stars, 0);

  const cards = [
    { label: "Tools", value: String(tools.length), href: "/admin/tools" },
    { label: "Categories", value: String(categories.length), href: "/admin/categories" },
    { label: "Pending submissions", value: String(pending), href: "/admin/submissions" },
    { label: "Featured tools", value: String(featured), href: "/admin/tools" },
    { label: "Combined stars", value: `★ ${formatStars(totalStars)}`, href: "/tools" },
  ];

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-xl border border-ink-700 bg-ink-850 p-5 shadow-card transition hover:border-phosphor-500/50 hover:shadow-glow"
          >
            <p className="font-mono text-3xl font-bold text-phosphor-300">
              {card.value}
            </p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-mist-500">
              {card.label}
            </p>
          </Link>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/admin/tools/new" className="btn-primary">
          + Add a tool
        </Link>
        <Link href="/admin/submissions" className="btn-ghost">
          Review submissions{pending > 0 ? ` (${pending})` : ""}
        </Link>
        <Link href="/" className="btn-ghost">
          View site ↗
        </Link>
      </div>
    </div>
  );
}
