/**
 * Refresh GitHub star counts for every tool in Supabase.
 *
 * Usage:
 *   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run refresh-stars
 * Optional: GITHUB_TOKEN=... to raise GitHub API rate limits.
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error(
    "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first (see .env.example).",
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey);
const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "hackatlas-refresh-stars",
  ...(process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {}),
};

const { data: tools, error } = await supabase
  .from("tools")
  .select("id, name, github_url, stars");
if (error) {
  console.error(error.message);
  process.exit(1);
}

for (const tool of tools) {
  const match = tool.github_url.match(/github\.com\/([\w.-]+)\/([\w.-]+)/);
  if (!match) continue;
  const [, owner, repo] = match;
  const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers,
  });
  if (!res.ok) {
    console.warn(`! ${tool.name}: GitHub API ${res.status}, skipped`);
    continue;
  }
  const json = await res.json();
  const stars = json.stargazers_count ?? tool.stars;
  if (stars !== tool.stars) {
    const { error: updateError } = await supabase
      .from("tools")
      .update({ stars, updated_at: new Date().toISOString() })
      .eq("id", tool.id);
    console.log(
      updateError
        ? `! ${tool.name}: ${updateError.message}`
        : `✓ ${tool.name}: ${tool.stars} → ${stars}`,
    );
  } else {
    console.log(`= ${tool.name}: ${stars} (unchanged)`);
  }
}
console.log("Done.");
