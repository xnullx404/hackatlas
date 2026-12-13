/**
 * Mission Planner data — HackAtlas' flagship differentiator.
 * A mission is a goal turned into a chained, explained workflow of catalog
 * tools. Commands use {target} as the placeholder the planner fills in.
 */

export type SkillLevel = "beginner" | "intermediate" | "advanced";
export type MissionOS = "kali" | "ubuntu" | "macos" | "windows";

export interface MissionStep {
  /** catalog tool slug */
  tool: string;
  phase: string;
  title: string;
  /** why this step exists, in plain words */
  why: string;
  /** exact command; {target} is replaced by the planner */
  command: string;
  /** what good output looks like / what to look for */
  expect: string;
  tip: string;
  minutes: number;
  /** skill levels this step is shown to */
  levels: SkillLevel[];
}

export interface Mission {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  accent: string;
  targetLabel: string;
  targetPlaceholder: string;
  targetHint: string;
  outcome: string;
  steps: MissionStep[];
}

const ALL: SkillLevel[] = ["beginner", "intermediate", "advanced"];
const MID: SkillLevel[] = ["intermediate", "advanced"];
const ADV: SkillLevel[] = ["advanced"];

export const MISSIONS: Mission[] = [
  {
    slug: "bug-bounty-recon",
    name: "Bug Bounty Recon",
    tagline: "Domain in, attack surface out",
    description:
      "The exact pipeline working bug hunters run first: enumerate subdomains, find what's alive, fingerprint it, fuzz the interesting hosts, then let Nuclei hunt known issues — each step feeding the next.",
    icon: "radar",
    accent: "#17e06e",
    targetLabel: "Target domain",
    targetPlaceholder: "example.com",
    targetHint: "A domain you own or that is explicitly in scope of a bug bounty program.",
    outcome: "A prioritised list of live hosts with tech stacks and candidate vulnerabilities to test manually.",
    steps: [
      {
        tool: "subfinder",
        phase: "Enumerate",
        title: "Find every subdomain, passively",
        why: "Bug bounty gold hides on forgotten subdomains — dev, staging, old admin panels. Subfinder queries dozens of passive sources (certificate logs, DNS datasets) without sending a single packet to the target, so it's fast and safe.",
        command: "subfinder -d {target} -silent -o subs.txt",
        expect: "A list of subdomains in subs.txt — dozens for a small target, thousands for a big one. Skim for words like dev, staging, admin, api, vpn.",
        tip: "Add free API keys (Shodan, VirusTotal, SecurityTrails) to ~/.config/subfinder/provider-config.yaml — it can double or triple what you find.",
        minutes: 3,
        levels: ALL,
      },
      {
        tool: "amass",
        phase: "Enumerate",
        title: "Go deeper with Amass",
        why: "Subfinder is fast; Amass is thorough. It correlates DNS, certificates and ASN data to find assets Subfinder's sources miss. Running both and merging is the professional habit.",
        command: "amass enum -passive -d {target} -o amass.txt && sort -u subs.txt amass.txt -o all-subs.txt",
        expect: "all-subs.txt is your merged, de-duplicated subdomain list. The gap between the two files is why you run both.",
        tip: "Passive mode never touches the target. Save active enumeration for when the program scope explicitly allows it.",
        minutes: 8,
        levels: MID,
      },
      {
        tool: "httpx",
        phase: "Probe",
        title: "Find what's actually alive",
        why: "Most subdomains are dead or parked. httpx probes each one and reports status code, page title and detected technology — turning a raw list into a map you can prioritise.",
        command: "cat all-subs.txt | httpx -silent -status-code -title -tech-detect -o live.txt",
        expect: "live.txt with one line per responding host. Hunt for 200s with interesting titles, login pages, and old tech versions.",
        tip: "No all-subs.txt yet? Beginner plans skip Amass — use subs.txt as the input instead. The planner's script handles this for you.",
        minutes: 4,
        levels: ALL,
      },
      {
        tool: "nmap",
        phase: "Probe",
        title: "Scan the interesting hosts for open ports",
        why: "Web ports are only part of the surface. A service scan on your best hosts reveals databases, admin panels on odd ports, and forgotten services that never got patched.",
        command: "nmap -sV -T4 --top-ports 1000 -iL live-hosts.txt -oN ports.txt",
        expect: "Open ports with service versions. Anything non-standard (8080, 8443, 9200, 27017) deserves a manual look.",
        tip: "Put one hostname per line in live-hosts.txt first (cut -d' ' -f1 live.txt). Only scan hosts inside your authorised scope.",
        minutes: 10,
        levels: MID,
      },
      {
        tool: "ffuf",
        phase: "Discover",
        title: "Fuzz hidden paths on the best host",
        why: "The juiciest endpoints are never linked: /admin, /backup, /.git, old API versions. ffuf brute-forces paths from a wordlist and filters the noise so real finds stand out.",
        command: "ffuf -u https://{target}/FUZZ -w /usr/share/seclists/Discovery/Web-Content/common.txt -mc 200,301,302,403 -t 40",
        expect: "A short list of real paths. 403s count — they prove something exists and is worth probing differently.",
        tip: "Soft-404 site flooding you with fake hits? Add -ac and ffuf auto-calibrates the filter for you.",
        minutes: 6,
        levels: ALL,
      },
      {
        tool: "nuclei",
        phase: "Hunt",
        title: "Let Nuclei check 10,000 known issues",
        why: "Nuclei runs community templates for known CVEs, exposed panels, default credentials and misconfigurations across all your live hosts at once. It's the highest findings-per-minute step in recon.",
        command: "nuclei -l live.txt -severity critical,high,medium -o findings.txt",
        expect: "findings.txt with template name, severity and URL per hit. Verify every finding manually before reporting — templates can false-positive.",
        tip: "Run nuclei -update-templates weekly. A stale template set is a blind scanner.",
        minutes: 12,
        levels: ALL,
      },
      {
        tool: "sqlmap",
        phase: "Hunt",
        title: "Test one promising parameter for SQL injection",
        why: "Automated scanners miss injection points that need a real parameter. When you find a URL with an id-style parameter in scope, sqlmap tests it properly instead of you hand-crafting payloads for an hour.",
        command: "sqlmap -u \"https://{target}/item?id=1\" --batch --level=2 --risk=1",
        expect: "Either a clear 'not injectable' or the parameter, injection type and database fingerprint. Stop at proof — never dump data you don't own.",
        tip: "Swap in a real URL you found during fuzzing. --batch answers prompts with defaults so it runs unattended.",
        minutes: 15,
        levels: ADV,
      },
    ],
  },
  {
    slug: "web-app-audit",
    name: "Web App Audit",
    tagline: "Audit your own site like an attacker",
    description:
      "A structured pass over a web application you own: fingerprint the stack, crawl it with a proxy, fuzz hidden content, scan for known issues, and test the classic injection points.",
    icon: "globe",
    accent: "#22b8d8",
    targetLabel: "Target URL or host",
    targetPlaceholder: "https://example.com",
    targetHint: "Your own site or a deliberately vulnerable lab app (DVWA, Juice Shop).",
    outcome: "A findings list covering exposed paths, outdated components, misconfigurations and injection points.",
    steps: [
      {
        tool: "httpx",
        phase: "Fingerprint",
        title: "Fingerprint the stack",
        why: "You can't audit what you haven't identified. httpx reports the server, framework and tech fingerprints so you know which vulnerability classes to prioritise.",
        command: "echo {target} | httpx -silent -status-code -title -tech-detect -server",
        expect: "Status, title, server header and detected technologies. Note versions — old versions are your first leads.",
        tip: "A version number in a header is a gift. Check it against known CVEs before scanning anything.",
        minutes: 2,
        levels: ALL,
      },
      {
        tool: "nikto",
        phase: "Scan",
        title: "Quick misconfiguration sweep with Nikto",
        why: "Nikto checks thousands of known-bad files, outdated server versions and dangerous defaults in minutes. It's noisy but catches the embarrassing stuff first.",
        command: "nikto -h {target} -o nikto.txt",
        expect: "Findings grouped by severity-ish importance: missing security headers, exposed files, old software. Verify before you panic.",
        tip: "Nikto is loud in logs. On your own site that's fine — and a good test that your logging works.",
        minutes: 5,
        levels: ALL,
      },
      {
        tool: "gobuster",
        phase: "Discover",
        title: "Brute-force hidden directories",
        why: "Backups, admin panels, .env files and old uploads rarely get linked — but they're still served. Gobuster's simple mode-based sweep is the fastest first pass.",
        command: "gobuster dir -u {target} -w /usr/share/seclists/Discovery/Web-Content/common.txt -x php,txt,bak -t 30",
        expect: "Discovered paths with status codes. Anything ending .bak, .sql, .env or named backup/admin is a priority check.",
        tip: "Start with common.txt (4,600 words). Escalate to directory-list-2.3-medium.txt only if the first pass is clean.",
        minutes: 6,
        levels: ALL,
      },
      {
        tool: "owasp-zap",
        phase: "Scan",
        title: "Spider and actively scan with OWASP ZAP",
        why: "ZAP crawls your app like a user, then actively attacks every parameter it found — XSS, injection, path traversal. It's the closest thing to a free Burp Suite Pro scan.",
        command: "zap-baseline.py -t {target} -r zap-report.html",
        expect: "An HTML report with alerts by risk level. High alerts first; informational ones teach you your app's surface.",
        tip: "The baseline scan is passive and safe. Run the full active scan only against your own app or a lab — it sends real attack payloads.",
        minutes: 15,
        levels: MID,
      },
      {
        tool: "nuclei",
        phase: "Scan",
        title: "Template-scan for known CVEs and exposures",
        why: "Your stack has known vulnerabilities with public templates. Nuclei checks your exact versions and paths against thousands of them faster than you can read release notes.",
        command: "nuclei -u {target} -severity critical,high,medium -o nuclei-findings.txt",
        expect: "Matched templates with severity and evidence URL. Each one is a patch-or-verify task.",
        tip: "Tag-filter to your stack (e.g. -tags wordpress,php) for a faster, deeper pass.",
        minutes: 8,
        levels: ALL,
      },
      {
        tool: "sqlmap",
        phase: "Test",
        title: "Test parameters for SQL injection",
        why: "One injectable parameter can mean the whole database. sqlmap automates the tedious detection and proves exploitability safely with --batch defaults.",
        command: "sqlmap -u \"{target}/search?q=test\" --batch --level=2 --risk=1",
        expect: "Injectable or not, with the technique used. On your own app, follow up by fixing with parameterised queries — then re-test.",
        tip: "Replace /search?q=test with a real parameterised URL from your crawl. Forms work too: sqlmap -u URL --forms.",
        minutes: 12,
        levels: MID,
      },
      {
        tool: "payloads-all-the-things",
        phase: "Test",
        title: "Manual payload testing with PayloadsAllTheThings",
        why: "Scanners miss context-specific flaws. PayloadsAllTheThings is the field manual of XSS, SSRF, XXE and upload-bypass payloads to try by hand where your app takes input.",
        command: "git clone https://github.com/swisskyrepo/PayloadsAllTheThings.git && ls PayloadsAllTheThings",
        expect: "A folder per vulnerability class. Pick the class matching your input (search box → XSS, URL fetcher → SSRF) and work the list.",
        tip: "Test in a browser with DevTools open — watch whether your payload reflects, executes, or gets encoded.",
        minutes: 20,
        levels: ADV,
      },
    ],
  },
  {
    slug: "osint-investigation",
    name: "OSINT Investigation",
    tagline: "From one username to a full footprint",
    description:
      "Investigate a person or organisation using only public sources: username enumeration, email harvesting, subdomain mapping and decoding whatever you find. For research, journalism and defending your own footprint.",
    icon: "fingerprint",
    accent: "#ffc857",
    targetLabel: "Username or domain",
    targetPlaceholder: "johndoe",
    targetHint: "A username (for Sherlock) — or your own name, to audit your own footprint first.",
    outcome: "A map of public accounts, emails and infrastructure tied to the target identity.",
    steps: [
      {
        tool: "sherlock",
        phase: "Enumerate",
        title: "Hunt the username across 400+ sites",
        why: "People reuse usernames everywhere. Sherlock checks hundreds of platforms in minutes and reports which accounts exist — the skeleton of any footprint.",
        command: "sherlock {target} --timeout 10 --output sherlock-results.txt",
        expect: "A list of claimed accounts with URLs. Verify each manually — same username doesn't always mean same person.",
        tip: "Run it on your own username first. Most people are shocked how much of their life is one search away.",
        minutes: 4,
        levels: ALL,
      },
      {
        tool: "theharvester",
        phase: "Enumerate",
        title: "Harvest emails and hosts from public sources",
        why: "Search engines, certificate logs and public datasets leak an organisation's email patterns and hostnames. theHarvester collects them in one pass — gold for understanding (or defending) an org's exposure.",
        command: "theHarvester -d {target} -b all -l 200 -f harvest.html",
        expect: "Emails, subdomains, IPs and hosts in an HTML report. Email format (first.last@) is itself a finding.",
        tip: "If your target is a username, swap in their employer's domain here. -b all queries every source; expect a few minutes.",
        minutes: 6,
        levels: ALL,
      },
      {
        tool: "subfinder",
        phase: "Map",
        title: "Map the organisation's subdomains",
        why: "Subdomains reveal structure: vpn., mail., dev., old marketing sites. Passive enumeration builds the org chart of their internet presence without touching their servers.",
        command: "subfinder -d {target} -silent -o osint-subs.txt",
        expect: "A subdomain list to cross-reference with harvested hosts. Forgotten subdomains are where breaches start.",
        tip: "Works on a domain target. For a pure username investigation, skip to CyberChef with whatever strings you collected.",
        minutes: 3,
        levels: MID,
      },
      {
        tool: "httpx",
        phase: "Map",
        title: "See what those hosts actually serve",
        why: "Titles and tech fingerprints turn hostnames into understanding: which are login portals, which run old software, which are parked.",
        command: "cat osint-subs.txt | httpx -silent -status-code -title -tech-detect",
        expect: "Live hosts with titles. Screenshot anything surprising for your report — pages change.",
        tip: "Archive important finds (archive.org) so your evidence survives the target cleaning up.",
        minutes: 4,
        levels: MID,
      },
      {
        tool: "cyberchef",
        phase: "Decode",
        title: "Decode the weird strings you found",
        why: "Investigations surface base64 blobs, JWTs, hashes and encoded URLs. CyberChef chains decode operations visually — no code, instant answers.",
        command: "open https://gchq.github.io/CyberChef/  # paste the string, try 'Magic' first",
        expect: "Decoded plaintext, parsed JWT claims, or identified hash types. 'Magic' mode guesses the encoding for you.",
        tip: "JWTs found in page source often leak user IDs, roles and expiry — decode before you judge.",
        minutes: 5,
        levels: ALL,
      },
      {
        tool: "seclists",
        phase: "Expand",
        title: "Expand with wordlist-driven discovery",
        why: "SecLists' discovery lists power the next round: common usernames, subdomains and paths to test against what you already found.",
        command: "ls /usr/share/seclists/Discovery/DNS/ && head /usr/share/seclists/Usernames/top-usernames-shortlist.txt",
        expect: "Curated lists for every expansion angle. Pair with ffuf/Gobuster in the recon mission for active discovery.",
        tip: "OSINT stays passive and legal: public sources only, no password guessing against real accounts. Ever.",
        minutes: 5,
        levels: ADV,
      },
    ],
  },
  {
    slug: "network-assessment",
    name: "Network Assessment",
    tagline: "Know every device on your network",
    description:
      "Assess a network you own or administer: discover hosts, scan services, capture traffic, harden the machines, and watch it all with an IDS. The defensive twin of a pentest.",
    icon: "network",
    accent: "#4dd8f0",
    targetLabel: "Network range (CIDR)",
    targetPlaceholder: "192.168.1.0/24",
    targetHint: "Your home or lab network range. Never scan networks you don't own or administer.",
    outcome: "An inventory of live hosts and services, hardening gaps, and monitoring in place.",
    steps: [
      {
        tool: "nmap",
        phase: "Discover",
        title: "Sweep for live hosts",
        why: "You can't secure devices you don't know exist — forgotten cameras, smart TVs, a neighbour on your Wi-Fi. A ping sweep inventories everything that answers.",
        command: "nmap -sn {target}",
        expect: "Every live host with IP and (on your LAN) MAC vendor. Unknown devices are your first investigation.",
        tip: "Run it again at a different time of day — devices sleep. Compare lists to spot guests.",
        minutes: 3,
        levels: ALL,
      },
      {
        tool: "nmap",
        phase: "Scan",
        title: "Scan services and versions",
        why: "Open ports are doors; version banners tell you if the lock is from 2015. A service scan maps exactly what each device exposes.",
        command: "nmap -sV -T4 {target} -oN network-services.txt",
        expect: "Per-host open ports with service versions. Telnet, FTP, old SMB or exposed admin panels = fix list.",
        tip: "-T4 is fast on a LAN. Add --script vuln for a deeper pass on your own machines.",
        minutes: 10,
        levels: ALL,
      },
      {
        tool: "wireshark",
        phase: "Observe",
        title: "Watch the traffic itself",
        why: "Scans show doors; packet capture shows conversations. Wireshark reveals plaintext protocols, chatty IoT devices phoning home, and DNS queries you'd never expect.",
        command: "wireshark  # capture on your interface, filter: dns || http || telnet",
        expect: "Live packets you can filter and follow. Any http:// or telnet traffic is credentials in cleartext.",
        tip: "Start with Statistics → Protocol Hierarchy for a one-screen summary of what your network actually does.",
        minutes: 15,
        levels: MID,
      },
      {
        tool: "lynis",
        phase: "Harden",
        title: "Audit each Linux machine with Lynis",
        why: "Network security fails at the endpoint. Lynis audits a Linux host's configuration — SSH settings, file permissions, outdated packages — and scores its hardening.",
        command: "sudo lynis audit system",
        expect: "A hardening index plus concrete suggestions with IDs you can look up. Fix the warnings first.",
        tip: "Run it on your server/VM, not your daily driver first — learn the report where breaking things is cheap.",
        minutes: 8,
        levels: ALL,
      },
      {
        tool: "suricata",
        phase: "Monitor",
        title: "Put an IDS on watch with Suricata",
        why: "Assessment is a snapshot; intrusion detection is a guard dog. Suricata inspects traffic against thousands of threat rules and alerts on matches.",
        command: "sudo suricata -i eth0 -c /etc/suricata/suricata.yaml -l /var/log/suricata/",
        expect: "fast.log alerts for rule matches. Tune out your own noise (backups, updates) until alerts mean something.",
        tip: "Update rules with suricata-update. An IDS with stale rules is a smoke detector with no battery.",
        minutes: 20,
        levels: ADV,
      },
      {
        tool: "wazuh",
        phase: "Monitor",
        title: "Centralise security monitoring with Wazuh",
        why: "One machine's logs are trivia; every machine's logs in one dashboard is detection. Wazuh collects, correlates and alerts across your whole network.",
        command: "curl -sO https://packages.wazuh.com/4.9/wazuh-install.sh && sudo bash wazuh-install.sh -a",
        expect: "A SIEM dashboard with agents reporting file integrity, logins and vulnerabilities per host.",
        tip: "Start with one agent on your most important machine. Expand once alerts are tuned, not before.",
        minutes: 30,
        levels: ADV,
      },
    ],
  },
  {
    slug: "password-audit",
    name: "Password Audit",
    tagline: "Find out how crackable your passwords are",
    description:
      "Audit password strength the way attackers test it: online guessing against your own login, offline hash cracking on your own hashes, and the wordlists that make both work. For your own accounts and labs only.",
    icon: "key",
    accent: "#ff7d9c",
    targetLabel: "Your lab host or hash file",
    targetPlaceholder: "192.168.1.10",
    targetHint: "A lab VM/service you own, or hashes you generated yourself for testing.",
    outcome: "Proof of which passwords fall in minutes — and the policy changes that fix them.",
    steps: [
      {
        tool: "seclists",
        phase: "Prepare",
        title: "Get the wordlists attackers actually use",
        why: "Cracking is only as good as the list. SecLists bundles rockyou and curated password lists ranked by real-world frequency — the same ammunition, pointed at your own defences.",
        command: "ls /usr/share/seclists/Passwords/ && wc -l /usr/share/seclists/Passwords/rockyou.txt",
        expect: "rockyou.txt with ~14M real leaked passwords. If yours is in there, it falls in seconds.",
        tip: "Check your own passwords against rockyou offline: grep -x 'yourpassword' rockyou.txt. Found = change it everywhere.",
        minutes: 3,
        levels: ALL,
      },
      {
        tool: "hydra",
        phase: "Online",
        title: "Test your own login against guessing",
        why: "Hydra shows what an attacker faces: how fast guesses fly, and whether your lockout/rate-limiting actually engages. Test it on your lab service before someone tests production.",
        command: "hydra -l admin -P /usr/share/seclists/Passwords/rockyou.txt ssh://{target} -t 4",
        expect: "Either a cracked credential (fix immediately) or a wall of failures plus lockouts — the outcome you want to prove.",
        tip: "Keep -t low on your own gear. The lesson is whether defences trigger, not raw speed.",
        minutes: 10,
        levels: MID,
      },
      {
        tool: "john-the-ripper",
        phase: "Offline",
        title: "Crack your own hashes with John",
        why: "If a hash database leaks, attackers crack offline at full speed with no lockouts. John shows how your password choices survive that reality.",
        command: "john --wordlist=/usr/share/seclists/Passwords/rockyou.txt hashes.txt && john --show hashes.txt",
        expect: "Cracked hashes with the plaintexts. Time-to-crack is your password policy's report card.",
        tip: "Generate test hashes yourself first (mkpasswd, htpasswd). Never crack hashes you don't own.",
        minutes: 12,
        levels: ALL,
      },
      {
        tool: "hashcat",
        phase: "Offline",
        title: "GPU-speed cracking with Hashcat",
        why: "Hashcat on a GPU tries billions of candidates per second against fast hashes. It demonstrates why algorithm choice (bcrypt/argon2 vs MD5) matters more than password cleverness.",
        command: "hashcat -m 0 hashes.txt /usr/share/seclists/Passwords/rockyou.txt",
        expect: "Crack speed in H/s and recovered passwords. Compare -m 0 (MD5) with -m 3200 (bcrypt) to feel the difference.",
        tip: "Rules multiply power: -r /usr/share/hashcat/rules/best64.rule mutates each word 64 ways.",
        minutes: 12,
        levels: MID,
      },
      {
        tool: "cyberchef",
        phase: "Analyse",
        title: "Identify unknown hash formats",
        why: "Before cracking, know what you're holding. CyberChef's hash identification and encoding tools classify mystery strings from your own systems and logs.",
        command: "open https://gchq.github.io/CyberChef/  # recipe: Analyse hash",
        expect: "Likely hash type and length analysis, so you pick the right John/Hashcat mode first try.",
        tip: "Length is a strong hint: 32 hex = MD5 family, 64 = SHA-256 family, $2b$ prefix = bcrypt.",
        minutes: 4,
        levels: ALL,
      },
      {
        tool: "lynis",
        phase: "Harden",
        title: "Audit the password policy itself",
        why: "Cracking proves the symptom; policy is the cure. Lynis checks PAM rules, password ageing and SSH auth settings on your Linux hosts.",
        command: "sudo lynis audit system --tests-from-group authentication",
        expect: "Authentication findings: weak PAM config, passwordless accounts, permissive SSH. Fix, then re-run the crack steps.",
        tip: "The full loop is the lesson: crack → fix policy → crack again → watch it fail. That's a portfolio story.",
        minutes: 8,
        levels: ADV,
      },
    ],
  },
];

export function getMission(slug: string): Mission | undefined {
  return MISSIONS.find((m) => m.slug === slug);
}

export const SKILL_LABELS: Record<SkillLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const OS_LABELS: Record<MissionOS, string> = {
  kali: "Kali Linux",
  ubuntu: "Ubuntu / Debian",
  macos: "macOS",
  windows: "Windows (WSL)",
};

export const OS_INSTALL_HINT: Record<MissionOS, string> = {
  kali: "Most tools are pre-installed on Kali. Missing one? sudo apt install <tool> — SecLists lives at /usr/share/seclists.",
  ubuntu: "Install via apt where available (sudo apt install nmap gobuster hydra john), Go tools via go install, and clone SecLists to /usr/share/seclists.",
  macos: "Install with Homebrew (brew install nmap ffuf gobuster hydra john-jumbo). Wordlist paths differ — clone SecLists and adjust the paths in commands.",
  windows: "Run everything inside WSL2 with Kali or Ubuntu — these tools assume a Linux shell. Paths and commands then work exactly as written.",
};

/**
 * Strip shell metacharacters/whitespace so a pasted target can't break
 * commands — and reject argument injection: a target starting with "-"
 * would be parsed as a tool flag (e.g. nmap --script=...) in generated
 * commands and the downloadable .sh. Found by external pentest 2026-12-13.
 * Applies to form input AND share-link URL params (same code path).
 */
export function sanitizeTarget(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[\s;|&$`"'<>(){}\[\]\\!#*?~]/g, "")
    .slice(0, 120);
  // Reject flag-like targets anywhere a host/URL begins.
  const hostPart = cleaned.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, "");
  if (hostPart.startsWith("-")) return "";
  // Only allow hostname / IP / CIDR / URL / username shaped targets.
  if (!/^[A-Za-z0-9][A-Za-z0-9._\-\/:@%+=]*$/.test(cleaned)) return "";
  return cleaned;
}

export function fillCommand(command: string, target: string): string {
  const t = sanitizeTarget(target) || "{target}";
  return command.split("{target}").join(t);
}

export function missionStepsFor(mission: Mission, level: SkillLevel): MissionStep[] {
  return mission.steps.filter((s) => s.levels.includes(level));
}
