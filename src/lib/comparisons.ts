/**
 * Verdict-first tool comparisons — decision guidance, not feature dumps.
 * Each answers "which one should I use, for what" in one screen.
 */

export interface ComparisonRow {
  dimension: string;
  a: string;
  b: string;
  winner: "a" | "b" | "tie";
}

export interface Comparison {
  slug: string;
  title: string;
  question: string;
  toolA: string; // catalog slug
  toolB: string;
  nameA: string;
  nameB: string;
  verdict: string;
  ruleOfThumb: string;
  rows: ComparisonRow[];
  chooseA: string[];
  chooseB: string[];
  commandA: string;
  commandB: string;
  faq: { q: string; a: string }[];
  relatedMission: string;
}

export const COMPARISONS: Comparison[] = [
  {
    slug: "ffuf-vs-gobuster",
    title: "ffuf vs Gobuster",
    question: "Which directory brute-forcer should you actually learn?",
    toolA: "ffuf",
    toolB: "gobuster",
    nameA: "ffuf",
    nameB: "Gobuster",
    verdict:
      "Gobuster for the quick first sweep, ffuf for the real work. Both are fast Go binaries and both live in Kali. Gobuster's mode-based commands are easier to remember and it bundles DNS/vhost modes; ffuf's FUZZ-anywhere design, rich filtering and auto-calibration win the moment a target fights back with soft-404s, parameters or POST bodies.",
    ruleOfThumb: "Gobuster is a hammer — grab it, hit directories, done. ffuf is a workshop — build the exact probe your target needs.",
    rows: [
      { dimension: "Core job", a: "General web fuzzer — paths, params, headers, POST data", b: "Directory, DNS and vhost brute-forcing modes", winner: "a" },
      { dimension: "Learning curve", a: "More flags; filtering takes practice", b: "Mode-guided, hard to get wrong", winner: "b" },
      { dimension: "Default threads", a: "40", b: "10 (gentler out of the box)", winner: "tie" },
      { dimension: "Custom 404 handling", a: "-ac auto-calibration, plus size/word/line filters", b: "Manual --exclude-length", winner: "a" },
      { dimension: "Recursion", a: "Built in (-recursion)", b: "Not available", winner: "a" },
      { dimension: "DNS / vhost modes", a: "Vhost via Host-header fuzzing; DNS needs other tools", b: "Dedicated dns and vhost modes", winner: "b" },
      { dimension: "Output for pipelines", a: "JSON/CSV/HTML, script-friendly", b: "Plain text, simple", winner: "a" },
    ],
    chooseA: [
      "The site returns soft-404s and your results are flooded with noise",
      "You need to fuzz parameters, headers or POST bodies, not just paths",
      "You want recursion into discovered directories automatically",
      "You're building a recon pipeline and need JSON output",
    ],
    chooseB: [
      "You're learning and want a command you can't misremember",
      "Quick first sweep of a CTF box or new target",
      "You need DNS subdomain or vhost enumeration in the same tool",
      "The target is fragile and gentle defaults matter",
    ],
    commandA: "ffuf -u https://target.com/FUZZ -w /usr/share/seclists/Discovery/Web-Content/common.txt -mc 200,301,302,403 -t 40",
    commandB: "gobuster dir -u https://target.com -w /usr/share/seclists/Discovery/Web-Content/common.txt -x php,txt -t 30",
    faq: [
      { q: "Is ffuf faster than Gobuster?", a: "At defaults on a clean target they're comparable — both are fast Go binaries. ffuf starts at 40 threads vs Gobuster's 10, so it finishes sooner but hits harder. On noisy targets ffuf's filtering saves more time than raw speed ever will." },
      { q: "Which one for bug bounty?", a: "ffuf. Real targets have soft-404s, WAFs and parameter surfaces; auto-calibration and matchers/filters are decisive. Keep Gobuster for DNS mode." },
      { q: "Which wordlist matters most?", a: "The wordlist beats the tool. Start with SecLists common.txt (~4,600 entries), escalate to directory-list-2.3-medium.txt when the first pass is clean." },
    ],
    relatedMission: "bug-bounty-recon",
  },
  {
    slug: "hydra-vs-john",
    title: "Hydra vs John the Ripper",
    question: "Online guessing or offline cracking — which attack are you actually running?",
    toolA: "hydra",
    toolB: "john-the-ripper",
    nameA: "THC-Hydra",
    nameB: "John the Ripper",
    verdict:
      "They don't compete — they attack different doors. Hydra guesses passwords against a live login (SSH, FTP, web forms) and is throttled by the server: lockouts, rate limits, logging. John cracks stolen hashes offline on your own hardware: no lockouts, full speed, but you need the hashes first. Beginners confuse them constantly; knowing which situation you're in is the whole skill.",
    ruleOfThumb: "Have a login page? Hydra. Have a hash file? John (or Hashcat). Have neither? You need recon first.",
    rows: [
      { dimension: "Attack type", a: "Online — guesses against a live service", b: "Offline — cracks hash files locally", winner: "tie" },
      { dimension: "Speed limit", a: "Server-side: lockouts, delays, bans", b: "Your hardware only; millions/sec on fast hashes", winner: "b" },
      { dimension: "Needs first", a: "A reachable login + username(s)", b: "A leaked/captured hash file", winner: "tie" },
      { dimension: "Detection risk", a: "High — every guess is logged by the target", b: "None — happens entirely on your machine", winner: "b" },
      { dimension: "Protocol coverage", a: "50+ services: SSH, FTP, HTTP forms, RDP, SMB…", b: "Hundreds of hash formats via jumbo build", winner: "tie" },
      { dimension: "Defence it tests", a: "Lockout policy, MFA, rate limiting", b: "Password strength + hashing algorithm choice", winner: "tie" },
    ],
    chooseA: [
      "Testing whether your own SSH/web login locks out attackers",
      "CTF boxes where a service login is the intended door",
      "Proving default credentials still work on your own gear",
    ],
    chooseB: [
      "You have hashes from your own system/lab to audit",
      "Measuring how fast your password policy falls to rockyou",
      "Cracking archive/document passwords you own (zip2john, pdf2john)",
    ],
    commandA: "hydra -l admin -P /usr/share/seclists/Passwords/rockyou.txt ssh://192.168.1.10 -t 4",
    commandB: "john --wordlist=/usr/share/seclists/Passwords/rockyou.txt hashes.txt && john --show hashes.txt",
    faq: [
      { q: "Which is faster?", a: "John, by orders of magnitude — offline cracking has no server throttling. But speed is irrelevant if you don't have hashes; Hydra works with nothing but a login prompt." },
      { q: "John or Hashcat for offline?", a: "Hashcat wins on GPU speed for supported hashes; John wins on format variety and CPU-only machines. Learn John's workflow first, add Hashcat when you have a GPU." },
      { q: "Is either legal to use?", a: "Against systems and hashes you own or are authorised to test — yes, that's the job. Against anyone else's accounts — no, that's unauthorised access." },
    ],
    relatedMission: "password-audit",
  },
  {
    slug: "subfinder-vs-amass",
    title: "Subfinder vs OWASP Amass",
    question: "Fast passive enumeration or deep asset mapping?",
    toolA: "subfinder",
    toolB: "amass",
    nameA: "Subfinder",
    nameB: "OWASP Amass",
    verdict:
      "Run both — that's the professional answer, and the recon mission does exactly that. Subfinder is the sprinter: dozens of passive sources, results in seconds, trivially scriptable. Amass is the cartographer: it correlates DNS, certificates and ASN data into a fuller asset map, at the cost of time and complexity. If forced to pick one for a first pass, Subfinder; for a serious engagement, Amass earns its runtime.",
    ruleOfThumb: "Subfinder for speed and pipelines, Amass for depth and mapping. Merge the outputs — the difference is the point.",
    rows: [
      { dimension: "Speed", a: "Seconds to a minute", b: "Minutes to much longer, by mode", winner: "a" },
      { dimension: "Depth", a: "Passive sources only", b: "Passive + active DNS, cert and ASN correlation", winner: "b" },
      { dimension: "Ease of use", a: "One flag and go; pipe-friendly", b: "Modes, config, graph database concepts", winner: "a" },
      { dimension: "API keys impact", a: "Free keys can double/triple results", b: "Also benefits; more sources to configure", winner: "tie" },
      { dimension: "Output", a: "Clean subdomain list, perfect for httpx", b: "Rich asset data, graph visualisation", winner: "tie" },
      { dimension: "Best moment", a: "First pass, automation, bug bounty triage", b: "Deep recon, attack-surface mapping, reporting", winner: "tie" },
    ],
    chooseA: [
      "You want live hosts in httpx within five minutes",
      "Building an automated recon pipeline",
      "Triage across many bug bounty programs",
    ],
    chooseB: [
      "Mapping an organisation's full external footprint",
      "You suspect assets hide outside the main domain",
      "Producing evidence-rich recon for a report",
    ],
    commandA: "subfinder -d example.com -silent -o subs.txt",
    commandB: "amass enum -passive -d example.com -o amass.txt",
    faq: [
      { q: "Do I need API keys?", a: "No, both work keyless — but free keys for Shodan, VirusTotal and SecurityTrails typically double or triple subdomain counts. It's the single biggest recon upgrade." },
      { q: "Is passive enumeration legal?", a: "Passive mode queries third-party datasets, not the target — it's the safest recon there is. Active modes touch the target, so scope authorisation matters." },
      { q: "What comes after enumeration?", a: "Merge, de-duplicate, probe with httpx for live hosts, then fuzz and scan the interesting ones — the Bug Bounty Recon mission chains all of it." },
    ],
    relatedMission: "bug-bounty-recon",
  },
];

export function getComparison(slug: string): Comparison | undefined {
  return COMPARISONS.find((c) => c.slug === slug);
}
