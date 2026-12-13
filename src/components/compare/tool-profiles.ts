/**
 * Editorial comparison profiles for every catalog tool.
 *
 * Strengths / limitations are derived from each tool's catalog description
 * and its well-documented behaviour — deliberately conservative: no speed
 * multipliers, no benchmark claims, no invented features. "Best for" frames
 * the job a tool fits instead of declaring a winner; the right choice
 * depends on the target, the scope you are authorised for, and what you
 * already know.
 */

export interface ToolProfile {
  strengths: string[];
  limitations: string[];
  /** The job this tool is the natural fit for. */
  bestFor: string;
  /** Who should learn it, and at what point in their path. */
  learnWhen: string;
}

export const TOOL_PROFILES: Record<string, ToolProfile> = {
  nmap: {
    strengths: [
      "Host discovery, port scanning, service/version and OS detection in one tool",
      "Nmap Scripting Engine (NSE) extends scans with checks for misconfigurations and known issues",
      "Preinstalled or packaged almost everywhere; output formats suit both humans and pipelines",
    ],
    limitations: [
      "Active probing is visible to the target and its logging — it is not stealthy by default",
      "Full-port and scripted scans can be slow against filtered or rate-limited hosts",
      "Results need interpretation: a filtered port is not proof a service is absent",
    ],
    bestFor: "Mapping what is actually listening on a network you are authorised to assess.",
    learnWhen: "First. It is the foundational recon skill every other network tool builds on.",
  },
  subfinder: {
    strengths: [
      "Passive-only enumeration: queries third-party sources without sending packets to the target",
      "Fast, single-purpose, and pipe-friendly — clean subdomain lists for downstream tools",
      "Free API keys for its sources can substantially increase coverage",
    ],
    limitations: [
      "Only finds subdomains that passive sources already know about",
      "Coverage varies by target; small or new domains may return very little",
      "Finds names, not live hosts — you still need a prober such as httpx next",
    ],
    bestFor: "A fast first pass over a domain's subdomains before probing what is live.",
    learnWhen: "Early in web recon, as soon as you understand what DNS and subdomains are.",
  },
  amass: {
    strengths: [
      "Correlates domains, subdomains, IPs, ASNs and certificates into an asset graph",
      "Passive and active enumeration modes in one framework",
      "Depth suits large-scope attack-surface mapping and reporting",
    ],
    limitations: [
      "Slower and more complex to configure than single-purpose enumerators",
      "Active modes touch the target, so scope authorisation matters",
      "Output volume needs triage before it becomes a target list",
    ],
    bestFor: "Deep external asset discovery when completeness matters more than speed.",
    learnWhen: "After a fast enumerator, when you need to understand how assets relate, not just list them.",
  },
  theharvester: {
    strengths: [
      "Gathers emails, names, subdomains, IPs and URLs from public sources in one run",
      "Classic OSINT starting point with many pluggable data sources",
      "Useful for understanding an organisation's public footprint",
    ],
    limitations: [
      "Results depend heavily on which sources respond and whether API keys are configured",
      "Public-source data can be stale; findings need verification",
      "Email/name harvesting is sensitive — only research targets you have a legitimate reason to assess",
    ],
    bestFor: "Building an initial public-footprint picture of a domain from open sources.",
    learnWhen: "Alongside subdomain enumeration, when learning OSINT methodology.",
  },
  sherlock: {
    strengths: [
      "Checks one username across hundreds of sites and returns profile URLs for hits",
      "Simple command, immediate results — good for teaching username reuse risk",
      "No account or API key needed for basic use",
    ],
    limitations: [
      "A matching username is not proof it is the same person",
      "Site checks break as websites change; false positives and negatives happen",
      "Investigating real people carries privacy and ethics obligations — keep it to authorised research",
    ],
    bestFor: "Checking where a username appears across public sites, e.g. auditing your own footprint.",
    learnWhen: "Early OSINT practice, ideally starting with your own usernames.",
  },
  httpx: {
    strengths: [
      "Probes lists of hosts for live HTTP/HTTPS services with status, title, tech and TLS details",
      "Built for pipelines: stdin in, structured results out",
      "Fast enough to triage large subdomain lists quickly",
    ],
    limitations: [
      "Only answers 'is it a live web service' — it does not test for vulnerabilities",
      "Aggressive probing of many hosts can look like scanning to defenders",
      "Needs an input list from an enumerator or inventory to be useful",
    ],
    bestFor: "Turning a raw host/subdomain list into a shortlist of live web services.",
    learnWhen: "Right after subdomain enumeration — it is the bridge to web testing.",
  },
  sqlmap: {
    strengths: [
      "Automates SQL injection detection and exploitation across major database engines",
      "Supports multiple injection techniques and can enumerate databases and tables",
      "Deep option set for tuning around filters and session requirements",
    ],
    limitations: [
      "Extremely noisy and potentially destructive against real applications — lab/authorised targets only",
      "Automation can miss context-specific flaws a manual tester would catch",
      "A 'not injectable' result is not proof an application is safe",
    ],
    bestFor: "Confirming and demonstrating SQL injection in a lab or authorised test application.",
    learnWhen: "After you understand SQL and how injection works manually — automation second.",
  },
  gobuster: {
    strengths: [
      "Mode-based commands (dir, dns, vhost) that are hard to misremember",
      "Fast Go binary with sensible, comparatively gentle defaults",
      "Directory, DNS subdomain and virtual-host brute-forcing in one tool",
    ],
    limitations: [
      "Less flexible filtering than a general fuzzer on soft-404-heavy targets",
      "No built-in recursion into discovered directories",
      "Plain-text output is less pipeline-friendly than JSON",
    ],
    bestFor: "A quick, reliable first sweep for hidden paths, subdomains or vhosts.",
    learnWhen: "As your first content-discovery tool; its modes teach the concepts cleanly.",
  },
  ffuf: {
    strengths: [
      "Fuzzes anywhere in a request — URL, headers, parameters, POST data",
      "Rich matchers/filters and auto-calibration tame soft-404 noise",
      "Recursion and JSON/CSV output suit serious pipelines",
    ],
    limitations: [
      "More flags to learn; filtering takes practice to get right",
      "Higher default thread count hits targets harder out of the box",
      "Directory discovery still lives or dies by wordlist quality",
    ],
    bestFor: "Content discovery and parameter fuzzing against targets that fight back with noise.",
    learnWhen: "Once basic directory brute-forcing feels limiting and you need control.",
  },
  nuclei: {
    strengths: [
      "Thousands of community YAML templates for known CVEs, exposures and misconfigurations",
      "Templates are readable and writable — you can learn checks by reading them",
      "Severity filtering keeps output focused on what matters",
    ],
    limitations: [
      "Finds known, templated issues — it does not reason about novel logic flaws",
      "Template quality and false positives vary; verify findings manually",
      "Scanning at scale without authorisation is still unauthorised testing",
    ],
    bestFor: "Checking authorised assets for known vulnerabilities and exposed panels at scale.",
    learnWhen: "After manual web basics, so you can judge whether a template hit is real.",
  },
  nikto: {
    strengths: [
      "Thousands of checks for dangerous files, outdated software and server misconfigurations",
      "One command, readable report — a fast sanity check for a web server",
      "Long-lived project; behaviour is well understood",
    ],
    limitations: [
      "Loud and easily detected; not suited to stealthy assessment",
      "Checks skew toward known files/versions rather than application logic",
      "Findings include informational noise that needs triage",
    ],
    bestFor: "A quick low-hanging-fruit sweep of a web server you own or may test.",
    learnWhen: "Early web testing, as an example of what automated server checks can and cannot see.",
  },
  "owasp-zap": {
    strengths: [
      "Full free web-app testing workflow: intercepting proxy, spider, passive and active scans",
      "Backed by OWASP with extensive documentation and add-ons",
      "GUI and headless/automation modes cover learning and CI use",
    ],
    limitations: [
      "Heavier to learn than single-purpose scanners; the proxy workflow takes practice",
      "Active scanning can alter data — never point it at production without authorisation",
      "Automated scans still miss business-logic flaws",
    ],
    bestFor: "Learning and performing structured web application testing without a commercial licence.",
    learnWhen: "When you move from running scanners to understanding requests and responses yourself.",
  },
  wireshark: {
    strengths: [
      "Deep dissection of hundreds of protocols, packet by packet, with display filters",
      "GUI for exploration plus tshark for scripted capture analysis",
      "The standard tool for learning how protocols actually behave",
    ],
    limitations: [
      "Encrypted traffic (TLS) limits what payload inspection can show",
      "Capturing on busy networks produces huge files that need filtering discipline",
      "Capturing other people's traffic raises legal and privacy issues — capture only what you are authorised to see",
    ],
    bestFor: "Debugging networks and learning protocols from real packets on your own network/lab.",
    learnWhen: "As soon as you study networking — seeing packets makes theory concrete.",
  },
  responder: {
    strengths: [
      "Demonstrates LLMNR/NBT-NS/mDNS poisoning risk concretely in internal assessments",
      "Captured authentication material shows defenders exactly why legacy name resolution should be disabled",
      "A staple teaching tool for internal-network hardening",
    ],
    limitations: [
      "Advanced and disruptive: poisoning name resolution affects real users on the segment",
      "Linux-only and needs the right network position to work at all",
      "Strictly for scoped, authorised internal tests — never a shared or production network without permission",
    ],
    bestFor: "Proving, in an authorised internal assessment, that legacy name-resolution protocols are a live risk.",
    learnWhen: "Late — after Active Directory and Windows authentication fundamentals, in a lab first.",
  },
  netexec: {
    strengths: [
      "Automates enumeration and credential validation across SMB, WinRM, LDAP and more",
      "Module system covers common internal-assessment checks in one syntax",
      "Successor to CrackMapExec with active development",
    ],
    limitations: [
      "Powerful against Windows estates — misuse is unauthorised access, full stop",
      "Broad credential testing can lock accounts if run carelessly",
      "Assumes you already understand AD concepts; it will not teach them",
    ],
    bestFor: "Authorised internal assessments of Windows/AD environments at network scale.",
    learnWhen: "After AD fundamentals and single-host tooling, inside a lab domain.",
  },
  impacket: {
    strengths: [
      "Python library plus ready-made tools for constructing and manipulating network protocols",
      "Reference implementations for many Windows-network techniques",
      "Scriptable — build exactly the probe an assessment needs",
    ],
    limitations: [
      "A library first: many tools assume you can read and adapt Python",
      "Examples are sharp-edged; running them without understanding is risky",
      "Windows-protocol focus — not a general-purpose scanner",
    ],
    bestFor: "Windows network assessment and protocol research where off-the-shelf tools stop short.",
    learnWhen: "When you can read Python and want to understand protocols below the GUI level.",
  },
  hydra: {
    strengths: [
      "Online login auditing across 50+ protocols (SSH, FTP, HTTP forms, databases…)",
      "Parallelised and flexible about username/password list combinations",
      "The standard way to test whether lockout and rate-limiting actually work",
    ],
    limitations: [
      "Online guessing is throttled by the server and logged by the target",
      "Can lock real accounts — test only systems you own or are authorised to audit",
      "Useless against MFA-protected or properly rate-limited logins (which is the point)",
    ],
    bestFor: "Auditing login defences — lockouts, rate limits, default credentials — on your own services.",
    learnWhen: "After you understand authentication and lockout policy, in a lab you control.",
  },
  "john-the-ripper": {
    strengths: [
      "Offline cracking across hundreds of hash formats, especially in the Jumbo build",
      "Dictionary, brute-force and rule-based mangling attacks",
      "Helper tools (zip2john, pdf2john…) extract hashes from files you own",
    ],
    limitations: [
      "Needs hashes first — it cannot attack a live login",
      "CPU-bound workflows are slower than GPU cracking for supported hashes",
      "Weak results usually mean a weak wordlist/ruleset, not a strong password",
    ],
    bestFor: "Auditing password strength from hash files you legitimately hold.",
    learnWhen: "When studying password storage — cracking your own lab hashes teaches hashing fast.",
  },
  hashcat: {
    strengths: [
      "GPU-powered recovery at very high guess rates for supported hash types",
      "300+ hash modes plus rule-based, mask and combinator attacks",
      "Benchmark standard for offline password recovery",
    ],
    limitations: [
      "Needs hashes first, and a capable GPU to shine",
      "Fast hashes fall quickly; slow hashes (bcrypt etc.) resist even GPUs",
      "Mode numbers and attack syntax take practice",
    ],
    bestFor: "High-speed offline auditing of hashes you own, especially with GPU hardware.",
    learnWhen: "After John's workflow, when hardware and hash types justify GPU cracking.",
  },
  "aircrack-ng": {
    strengths: [
      "Complete Wi-Fi auditing suite: monitor mode, capture, handshake analysis, key testing",
      "The canonical toolkit for checking WPA/WPA2 passphrase strength",
      "Works with common Linux wireless adapters that support monitor mode",
    ],
    limitations: [
      "Linux-focused and adapter/driver dependent — monitor mode support is essential",
      "Dictionary attacks only succeed against weak passphrases",
      "Auditing networks you do not own is illegal in most jurisdictions",
    ],
    bestFor: "Testing whether your own Wi-Fi passphrase survives a dictionary attack.",
    learnWhen: "After wireless fundamentals, on your own access point and adapter.",
  },
  kismet: {
    strengths: [
      "Passive wireless discovery — sniffs Wi-Fi, Bluetooth and other radio traffic without transmitting",
      "Doubles as a wireless IDS: rogue APs and deauthentication attacks stand out",
      "Rich logging for site surveys and investigations",
    ],
    limitations: [
      "Passive listening sees only what is transmitted within radio range",
      "Linux-focused; capture hardware quality shapes results",
      "Surveying others' networks still has privacy/legal boundaries",
    ],
    bestFor: "Wireless site surveys and spotting rogue or misconfigured access points.",
    learnWhen: "Alongside Wi-Fi fundamentals, starting with your own home network.",
  },
  "volatility-3": {
    strengths: [
      "Extracts processes, network connections, injected code and malware artefacts from RAM images",
      "Plugin architecture covers Windows, Linux and macOS memory",
      "The reference framework for memory forensics in incident response",
    ],
    limitations: [
      "Needs a memory image captured before shutdown — volatile by definition",
      "Advanced: output interpretation demands OS-internals knowledge",
      "Symbol/profile issues can complicate analysis of unusual builds",
    ],
    bestFor: "Incident-response memory analysis: what was running, connected, or injected.",
    learnWhen: "Late in a forensics path, after disk forensics and OS internals.",
  },
  cyberchef: {
    strengths: [
      "Hundreds of chained operations — encoding, encryption, compression, parsing — in the browser",
      "Data stays local: nothing leaves your machine in the standard web app",
      "Recipes make transformations reproducible and shareable",
    ],
    limitations: [
      "A transformation workbench, not an analysis oracle — you must know what to try",
      "Very large files can strain the browser",
      "Easy to paste sensitive data into the wrong tab; verify you are on the real site or self-host",
    ],
    bestFor: "Decoding, converting and inspecting suspicious strings, files and payloads safely.",
    learnWhen: "Immediately — it pays off in every CTF, log review and encoding puzzle.",
  },
  autopsy: {
    strengths: [
      "Graphical disk/phone forensics: deleted-file recovery, browser history, EXIF, timelines",
      "Built on The Sleuth Kit with ingest modules for common artefacts",
      "Professional-grade workflow without a commercial licence",
    ],
    limitations: [
      "Needs a forensic image; live-system analysis is a different discipline",
      "Large images and ingest modules take time and disk space",
      "Findings need chain-of-custody care to mean anything evidentially",
    ],
    bestFor: "Structured investigation of disk images in labs, CTFs and incident response.",
    learnWhen: "When starting digital forensics — its case workflow teaches method, not just clicks.",
  },
  metasploit: {
    strengths: [
      "Thousands of exploits, payloads, encoders and post-exploitation modules in one console",
      "Unified workflow from vulnerability validation to session handling",
      "The framework most security training assumes you know",
    ],
    limitations: [
      "Exploiting systems without authorisation is a crime, not a learning exercise",
      "Module quality varies; some exploits crash target services",
      "Size and option surface can overwhelm beginners without a lab plan",
    ],
    bestFor: "Validating vulnerabilities and learning exploitation workflow in an authorised lab.",
    learnWhen: "After networking and vulnerability basics, against deliberately vulnerable lab targets.",
  },
  bloodhound: {
    strengths: [
      "Graph analysis reveals shortest attack paths from a user to Domain Admin in AD/Azure",
      "Defenders use the same paths to find and cut dangerous permissions",
      "Turns abstract ACL misconfigurations into concrete, fixable routes",
    ],
    limitations: [
      "Needs collection data (e.g. SharpHound) from an environment you may assess",
      "Advanced: interpreting paths requires solid AD knowledge",
      "A clean graph is not proof an environment is safe — collection scope matters",
    ],
    bestFor: "Mapping and remediating Active Directory privilege-escalation paths.",
    learnWhen: "After AD administration fundamentals, ideally defending a lab domain first.",
  },
  lynis: {
    strengths: [
      "In-depth Linux/Unix audit: configuration, permissions, kernel settings, compliance checks",
      "Ends with a hardening index and concrete, prioritised fixes",
      "Runs locally with no agent or account required",
    ],
    limitations: [
      "Host-focused — it does not scan your network or web apps",
      "Suggestions need judgement; not every hardening tip fits every server",
      "Linux/macOS only",
    ],
    bestFor: "Hardening a Linux server you administer and tracking improvement over time.",
    learnWhen: "As soon as you run a Linux box — audit your own machine first.",
  },
  suricata: {
    strengths: [
      "High-performance IDS/IPS and network security monitoring with multi-threaded inspection",
      "Rich JSON event logs (EVE) that feed SIEMs well",
      "File extraction and TLS metadata alongside signature alerts",
    ],
    limitations: [
      "Needs traffic visibility (SPAN/TAP or host placement) and rule tuning to avoid alert fatigue",
      "Advanced to deploy well; performance tuning matters at scale",
      "Encrypted payloads limit content inspection",
    ],
    bestFor: "Network intrusion detection and security monitoring on infrastructure you defend.",
    learnWhen: "After networking and log-analysis basics, on a home-lab sensor first.",
  },
  seclists: {
    strengths: [
      "Curated wordlists for usernames, passwords, URLs, fuzzing payloads and more",
      "The default answer when another tool asks for a wordlist",
      "Organised by purpose, so list choice itself teaches methodology",
    ],
    limitations: [
      "A resource, not a tool — it does nothing without a fuzzer/cracker to feed",
      "Bigger lists are not always better; oversized lists waste time and noise budget",
      "Password lists must only be used against systems you are authorised to audit",
    ],
    bestFor: "Supplying quality wordlists to discovery, fuzzing and password-audit tools.",
    learnWhen: "Alongside your first fuzzing or cracking tool — list choice is half the result.",
  },
  "payloads-all-the-things": {
    strengths: [
      "Reference payloads and bypasses for SQLi, XSS, SSRF, SSTI, XXE, upload flaws and more",
      "Each class includes explanations and references, not just strings to copy",
      "The tab experienced web testers keep open during manual testing",
    ],
    limitations: [
      "A reference, not a scanner — it will not find or confirm flaws for you",
      "Payloads copied without understanding rarely survive real filters",
      "Testing payloads against systems without authorisation is unlawful",
    ],
    bestFor: "Manual web testing in a lab: learning how each vulnerability class is probed and bypassed.",
    learnWhen: "While learning web vulnerabilities one class at a time, in a practice app.",
  },
  wazuh: {
    strengths: [
      "Unified log analysis, file-integrity monitoring, vulnerability detection and compliance reporting",
      "Agent-based endpoint and cloud workload visibility with a central dashboard",
      "Free SIEM/XDR alternative to enterprise platforms",
    ],
    limitations: [
      "A platform to operate, not a single binary — deployment and tuning take real effort",
      "Alert quality depends on rules, agents and log sources you configure",
      "Resource-hungry compared with single-host audit tools",
    ],
    bestFor: "Centralised security monitoring across endpoints you defend.",
    learnWhen: "After single-host logging/auditing, when you are ready to run a small SOC stack in a lab.",
  },
};

/** Fallback for tools added to the catalog before a profile is authored. */
export function profileFor(slug: string): ToolProfile {
  return (
    TOOL_PROFILES[slug] ?? {
      strengths: ["See the tool page for its documented capabilities."],
      limitations: ["No editorial profile yet — judge from the catalog description and upstream docs."],
      bestFor: "See the tool page for its intended use.",
      learnWhen: "Check the tool page and upstream documentation for prerequisites.",
    }
  );
}
