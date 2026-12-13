/**
 * Mission Maps — beginner learning journeys ("Learn" path of /missions).
 *
 * This is the teaching counterpart to the goal-based Mission Planner
 * (src/lib/missions.ts). Content is static and bundled: no database read is
 * needed to learn, so every mission renders in demo mode and during static
 * generation. All examples are synthetic or use reserved documentation
 * addresses/domains (example.com, 203.0.113.0/24) and authorised-use framing.
 *
 * Tool slugs below are verified against the catalog seed data
 * (src/lib/seed-tools-*.json) and link to /tools/[slug].
 */

export interface LearnToolRef {
  /** catalog tool slug — must exist in the seed data */
  slug: string;
  name: string;
  /** why this tool belongs in this step, in plain words */
  note: string;
}

export interface LearnLink {
  label: string;
  url: string;
}

export interface LearnExample {
  title: string;
  /** synthetic command / packet / log / HTTP exchange, shown in a terminal block */
  code: string;
  /** how to read the example */
  note?: string;
}

export interface LearnStep {
  heading: string;
  /** plain-words explanation (one or two short paragraphs, \n\n separated) */
  explanation: string;
  keyPoints: string[];
  example?: LearnExample;
  tools?: LearnToolRef[];
  links?: LearnLink[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  /** index into options */
  answer: number;
  explanation: string;
}

export interface LearningMission {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  difficulty: "Beginner" | "Beginner+";
  /** estimated minutes, reading + knowledge check */
  minutes: number;
  /** hex accent, matching the Tactical Atlas Terminal palette */
  accent: string;
  objectives: string[];
  steps: LearnStep[];
  quiz: QuizQuestion[];
}

export const LEARNING_MISSIONS: LearningMission[] = [
  {
    slug: "network-analysis",
    title: "Network Analysis",
    tagline: "Read the wire like a story",
    description:
      "Every hack, every defence and every outage eventually shows up as packets. This mission builds the mental model first — addresses, ports, TCP vs UDP, DNS — then teaches you to open a packet capture in Wireshark and actually understand what you are looking at.",
    difficulty: "Beginner",
    minutes: 55,
    accent: "#22b8d8",
    objectives: [
      "Explain what IP addresses, ports and protocols each do",
      "Tell TCP and UDP apart and predict which one an app will use",
      "Follow a DNS lookup and a TCP handshake packet by packet",
      "Use Wireshark display filters to find the traffic that matters",
      "Read a single packet's headers and say what happened",
    ],
    steps: [
      {
        heading: "The map: devices, addresses and conversations",
        explanation:
          "A network is just devices exchanging addressed messages. Think of it in layers: the physical link (Wi-Fi or cable) moves bits to the next device, IP moves packets across many networks to the right machine, and TCP or UDP moves data between the right programs on those machines. You do not need to memorise the full OSI model — you need to know which layer a problem lives at, because that decides which tool can see it.\n\nWhen your laptop loads a website, dozens of these conversations happen at once: DNS to find the server, TCP to open a reliable channel, TLS to encrypt it, HTTP inside to ask for the page. Network analysis is the skill of untangling that bundle one conversation at a time.",
        keyPoints: [
          "IP gets a packet to the right machine; TCP/UDP gets it to the right program",
          "A 'conversation' (flow) is identified by source/destination IP + ports + protocol",
          "Most real traffic is layered: HTTP inside TLS inside TCP inside IP inside Ethernet/Wi-Fi",
        ],
        links: [
          {
            label: "Cloudflare: What is the OSI model?",
            url: "https://www.cloudflare.com/learning/ddos/glossary/open-systems-interconnection-model-osi/",
          },
        ],
      },
      {
        heading: "IP addresses: who is who",
        explanation:
          "An IPv4 address is a 32-bit number written as four octets, like 192.168.1.42. Some ranges are private — 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16 — meaning they only work inside a local network and get translated (NAT) to your router's public address on the way out. IPv6 is the newer 128-bit system, written in hex groups, created because IPv4 ran out of room.\n\nThe slash number is CIDR notation: it says how many bits identify the network. A /24 (like 192.168.1.0/24) leaves 8 bits for hosts, so 256 addresses. When you see an address in a capture, your first questions are: is it private or public, and is it mine?",
        keyPoints: [
          "Private ranges: 10/8, 172.16/12, 192.168/16 — never routed on the public internet",
          "CIDR /24 = 256 addresses, /16 = 65,536, /32 = exactly one host",
          "Documentation examples use reserved ranges like 203.0.113.0/24 — safe to practise with",
          "NAT lets many private devices share one public address",
        ],
        example: {
          title: "your own addresses (safe, local only)",
          code: "# Linux / macOS — list your interfaces and addresses\nip addr            # Linux\nifconfig           # macOS / older Linux\n\n# Windows\nipconfig",
          note: "Find your private address (often 192.168.x.x). That is the 'you' you will see as the source in your own captures.",
        },
        links: [
          {
            label: "Cloudflare: What is an IP address?",
            url: "https://www.cloudflare.com/learning/network-layer/what-is-an-ip-address/",
          },
        ],
      },
      {
        heading: "Ports and protocols: which program, which rules",
        explanation:
          "One machine runs many programs, so IP alone is not enough. A port is a 16-bit number (0–65535) that identifies the program: web servers listen on 443 (HTTPS) or 80 (HTTP), DNS uses 53, SSH uses 22. When your browser connects, it picks a random high 'ephemeral' port for its side, so the pair (your IP:ephemeral → server IP:443) uniquely names that conversation.\n\nAbove IP sit the two transport protocols. TCP is a careful courier: it numbers every byte, waits for acknowledgements, retransmits what is lost and delivers data in order. UDP is a postcard: fire and forget, no delivery guarantee, minimal overhead. Web pages and file transfers need TCP's guarantees; live voice, games and DNS lookups prefer UDP's speed and can tolerate or retry around loss themselves.",
        keyPoints: [
          "Well-known ports: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS",
          "TCP = reliable, ordered, connection-based; UDP = fast, unordered, connectionless",
          "A socket pair (src IP:port + dst IP:port) identifies one conversation",
        ],
        example: {
          title: "what is listening on your machine?",
          code: "# Linux — listening TCP/UDP sockets with process names\nss -tulpn\n\n# macOS\nlsof -i -P | grep LISTEN",
          note: "Every line is a program waiting for connections. Defenders audit this list; attackers scan for it from outside — with tools like Nmap, on systems they are authorised to test.",
        },
        tools: [
          {
            slug: "nmap",
            name: "Nmap",
            note: "The standard port scanner — use it on your own machines or a home lab to see your network the way an auditor would.",
          },
        ],
      },
      {
        heading: "DNS and the TCP handshake: how a connection starts",
        explanation:
          "Humans use names, machines use addresses, so almost every connection starts with DNS: your device asks a resolver 'what is the address for this name?', possibly walking from root servers down to the domain's authoritative server, and caches the answer for a while (the TTL). DNS traditionally rides on UDP port 53 because a lookup is one small question and one small answer.\n\nThen TCP opens with a three-way handshake: your machine sends SYN ('let's talk, my starting sequence number is X'), the server replies SYN-ACK ('agreed, mine is Y'), and you send ACK. Only then does application data flow. In a capture, that SYN/SYN-ACK/ACK trio is the unmistakable signature of a new TCP connection — and a flood of SYNs with no replies is the signature of a port scan or a SYN-flood attack.",
        keyPoints: [
          "DNS translates names to addresses; answers are cached for their TTL",
          "TCP handshake: SYN → SYN-ACK → ACK, synchronising sequence numbers",
          "Sequence numbers let TCP detect loss, reorder data and avoid duplicates",
        ],
        example: {
          title: "ask DNS yourself (example.com is a reserved domain)",
          code: "dig example.com A\n\n# ;; ANSWER SECTION:\n# example.com.   300   IN   A   203.0.113.25   <- synthetic answer\n#                ^^^ TTL seconds the answer may be cached",
          note: "Read it as: name, TTL, class, record type, value. You will meet A, AAAA, MX, TXT and CNAME records again in the OSINT mission.",
        },
        links: [
          {
            label: "Cloudflare: What is DNS?",
            url: "https://www.cloudflare.com/learning/dns/what-is-dns/",
          },
          {
            label: "RFC 9293 — Transmission Control Protocol",
            url: "https://www.rfc-editor.org/rfc/rfc9293",
          },
        ],
      },
      {
        heading: "Inside a packet: headers all the way down",
        explanation:
          "A packet is an envelope inside an envelope. Ethernet/Wi-Fi framing carries it one hop, the IP header carries source and destination addresses plus a TTL (hop limit) that decrements at each router so lost packets eventually die, and the TCP or UDP header carries the ports and — for TCP — sequence numbers and flags like SYN, ACK, PSH (push data now) and FIN (closing). The payload is whatever the application sent.\n\nCrucially, encryption (TLS) hides the payload, not the envelope. Even on an HTTPS connection you can see who talked to whom, when, how much data moved and in which direction. That metadata is why packet analysis matters to defenders — and why it must only be done on networks you own or are authorised to monitor.",
        keyPoints: [
          "Headers nest: Ethernet → IP → TCP/UDP → application data",
          "TTL/hop-limit prevents packets looping forever",
          "TLS encrypts payloads; addresses, ports, timing and sizes stay visible",
        ],
        tools: [
          {
            slug: "wireshark",
            name: "Wireshark",
            note: "The world's standard packet analyser — free, cross-platform, and the tool the rest of this mission is built around.",
          },
        ],
      },
      {
        heading: "Wireshark without drowning: filters first",
        explanation:
          "A busy interface produces thousands of packets a second; nobody reads them raw. Wireshark's power is the display filter bar: type a condition and only matching packets remain. Start broad (a protocol), then narrow (an address, a port, a conversation). Right-click any packet and choose 'Follow → TCP Stream' to see one whole conversation reassembled in order.\n\nPractise on your own machine and your own traffic: capture while you load a website you control or browse normally, then find the DNS query, the handshake and the TLS ClientHello (which still shows the site name in most cases, via SNI). Capturing other people's traffic without authorisation can be illegal — your own lab is the classroom.",
        keyPoints: [
          "dns — only DNS; tcp.port == 443 — only HTTPS-port traffic",
          "ip.addr == 192.168.1.42 — everything to or from one host",
          "tcp.flags.syn == 1 && tcp.flags.ack == 0 — connection attempts only",
          "Follow TCP Stream reassembles one conversation end to end",
        ],
        example: {
          title: "the same idea on the command line (your own capture file)",
          code: "# Summarise DNS in a capture you recorded yourself\ntshark -r my-capture.pcap -Y dns\n\n# Count conversations by endpoint\ntshark -r my-capture.pcap -q -z conv,ip",
          note: "tshark is Wireshark's terminal sibling — same dissectors and filter language, scriptable output.",
        },
        tools: [
          {
            slug: "wireshark",
            name: "Wireshark",
            note: "Includes tshark for terminal work. The display-filter language you learn here transfers to both.",
          },
        ],
        links: [
          {
            label: "Wireshark User's Guide",
            url: "https://www.wireshark.org/docs/wsug_html_chunked/",
          },
          {
            label: "Wireshark wiki: DisplayFilters",
            url: "https://wiki.wireshark.org/DisplayFilters",
          },
        ],
      },
      {
        heading: "Walkthrough: reading one synthetic packet",
        explanation:
          "Here is a single invented packet, the kind Wireshark would show mid-way through loading a web page. Read it top-down, envelope by envelope, and narrate what happened: a laptop on a home network sent application data to a web server, acknowledging data it had already received. Nothing about the page content is visible — TLS saw to that — but the shape of the conversation is completely legible.\n\nThat narration skill is the whole game. Analysts do it for thousands of packets with filters and statistics doing the heavy lifting, but every conclusion still reduces to 'this host said this to that host, then that happened next'.",
        keyPoints: [
          "Direction comes from addresses + ports: ephemeral → 443 means client → server",
          "PSH+ACK means 'here is data, and I received yours up to this point'",
          "Length and timing patterns can reveal behaviour even when payloads are encrypted",
        ],
        example: {
          title: "synthetic packet — invented addresses, realistic shape",
          code: "Frame 128: 1514 bytes on wire, captured on Wi-Fi\nEthernet II, Src: Laptop (aa:bb:cc:dd:ee:01), Dst: Router (aa:bb:cc:dd:ee:02)\nInternet Protocol v4, Src: 192.168.1.42, Dst: 203.0.113.25, TTL: 64\nTransmission Control Protocol, Src Port: 53124, Dst Port: 443\n  Flags: PSH, ACK   Seq: 1048577   Ack: 524289   Len: 1448\nTransport Layer Security\n  TLSv1.3 Record Layer: Application Data Protocol: http-over-tls\n  Encrypted Application Data: 1448 bytes (unreadable — as intended)",
          note: "192.168.1.42 is private (the laptop), 203.0.113.25 is a reserved documentation address standing in for a public server, port 443 says HTTPS, and the 1448-byte payload is a full-sized encrypted chunk. You know a lot — and nothing about the page itself.",
        },
      },
      {
        heading: "From packets to judgement",
        explanation:
          "Real analysis is asking questions of a capture: Which hosts did this machine talk to? Anything unexpected — a workstation contacting an unknown address at 3 a.m., huge uploads to a file-sharing site, DNS queries for gibberish domains that look algorithm-generated? Statistics views (conversations, endpoints, protocol hierarchy) answer the 'what is normal here' question, and filters chase the anomalies.\n\nKeep the ethics line bright: capture on your own devices and lab networks, or where you have explicit written authorisation. The same skill that defends a hospital network can invade a roommate's privacy, and the law treats those very differently.",
        keyPoints: [
          "Baseline first: normal conversations make anomalies obvious",
          "Hunt shapes, not just signatures: beaconing, rare destinations, odd hours, big uploads",
          "Only capture traffic you own or are authorised in writing to monitor",
        ],
        tools: [
          {
            slug: "wireshark",
            name: "Wireshark",
            note: "Statistics → Conversations and Protocol Hierarchy are your first two stops in any new capture.",
          },
          {
            slug: "suricata",
            name: "Suricata",
            note: "Automates this watching at network scale — you will meet it properly in Blue Team Operations.",
          },
        ],
        links: [
          {
            label: "tshark manual page",
            url: "https://www.wireshark.org/docs/man-pages/tshark.html",
          },
        ],
      },
    ],
    quiz: [
      {
        question: "A packet goes to 192.168.1.42, port 443. What do the address and port each identify?",
        options: [
          "Address = the program, port = the machine",
          "Address = the machine, port = the program on it",
          "Both identify the machine; the port is a backup",
          "Address = the network cable, port = the Wi-Fi channel",
        ],
        answer: 1,
        explanation:
          "IP addresses route to a machine; ports demultiplex to the right program on that machine. 443 is the well-known HTTPS port.",
      },
      {
        question: "Why does a live voice call usually prefer UDP over TCP?",
        options: [
          "UDP encrypts audio automatically",
          "UDP guarantees every packet arrives",
          "A late retransmitted packet is useless for live audio, so low overhead and no waiting wins",
          "TCP cannot carry audio data",
        ],
        answer: 2,
        explanation:
          "TCP retransmits and reorders, adding delay. For live media a dropped packet is just a tiny glitch, while waiting for a retransmit ruins the conversation.",
      },
      {
        question: "In a capture you see SYN, then SYN-ACK, then ACK between two hosts. What just happened?",
        options: [
          "A DNS lookup completed",
          "A TCP connection was established (three-way handshake)",
          "The connection was torn down",
          "A TLS certificate was verified",
        ],
        answer: 1,
        explanation:
          "That trio is the TCP three-way handshake synchronising sequence numbers before data flows. TLS happens after, inside the connection.",
      },
      {
        question: "Your HTTPS traffic is captured by someone on the same network. What can they still see?",
        options: [
          "Your passwords, but not which sites you visited",
          "Nothing at all — HTTPS hides everything",
          "The full page content, because Wi-Fi decrypts it",
          "Destination addresses, ports, timing and data sizes — but not the encrypted content",
        ],
        answer: 3,
        explanation:
          "TLS encrypts the payload. The envelope — who, when, how much — remains visible, which is exactly what traffic analysis works with.",
      },
      {
        question: "Which Wireshark display filter shows only connection attempts?",
        options: [
          "tcp.flags.syn == 1 && tcp.flags.ack == 0",
          "dns",
          "ip.addr == 443",
          "http.request.method == \"SYN\"",
        ],
        answer: 0,
        explanation:
          "A bare SYN (SYN set, ACK clear) is a client asking to open a connection. SYN-ACK replies have both flags set.",
      },
    ],
  },
  {
    slug: "osint-fundamentals",
    title: "OSINT Fundamentals",
    tagline: "Public information, professionally handled",
    description:
      "Open-source intelligence is finding and verifying what is already public: domains, DNS records, certificates, usernames, documents. Done well it is how defenders map their own exposure and how investigators build a case from crumbs. Done carelessly it becomes stalking. This mission teaches the craft and the line.",
    difficulty: "Beginner",
    minutes: 50,
    accent: "#f5a623",
    objectives: [
      "Define OSINT and separate passive research from active probing",
      "Use search operators and public records deliberately, not randomly",
      "Read DNS records and domain registration data",
      "Check username and subdomain exposure with catalog tools",
      "Verify findings and stay inside legal and ethical boundaries",
    ],
    steps: [
      {
        heading: "What OSINT is — and is not",
        explanation:
          "OSINT is intelligence built from publicly available sources: websites, DNS, certificate logs, public registries, social posts people chose to publish, documents an organisation posted itself. The 'open' refers to the source being public, not to permission to do anything with it. Aggregating someone's home address, routines or family details to harass or expose them is doxxing, and it can be illegal even if every crumb was technically public.\n\nProfessionals use OSINT to defend: a company maps its own forgotten subdomains and leaked documents before attackers do; a journalist verifies a claim; a researcher checks whether their own username trail links accounts they meant to keep separate. Start with yourself and your own assets — it is the safest and most instructive target there is.",
        keyPoints: [
          "Public source ≠ fair game for any purpose; intent and harm matter",
          "Passive = you only read third-party records; active = you touch the target",
          "Best first target: your own name, username and domains",
        ],
      },
      {
        heading: "Search like an investigator",
        explanation:
          "A search engine is an index you can interrogate precisely. Operators narrow it: site:example.com limits to one domain, filetype:pdf finds documents, quotes force exact phrases, and a minus sign excludes noise. Combined, they surface things like staging sites, exposed directory listings or forgotten PDFs that an organisation published and forgot.\n\nWork a question, not a hunch: write down what you are trying to learn, run a few targeted queries, and record what each result actually proves. Screenshots with timestamps beat memory, and a source list lets someone else reproduce your work — the difference between research and gossip.",
        keyPoints: [
          "site:, filetype:, \"exact phrase\" and -exclude are the core operators",
          "Define the question before searching; log sources as you go",
          "A search result proves a page was indexed, not that its claims are true",
        ],
        example: {
          title: "operator patterns (aim them at domains you own or may research)",
          code: "site:example.com filetype:pdf\nsite:example.com \"internal use only\"\n\"your-own-username\" -site:example.com",
          note: "example.com is a reserved domain, so these are patterns to adapt — swap in a domain you own or have a legitimate reason to research.",
        },
      },
      {
        heading: "DNS fundamentals: the internet's public phone book",
        explanation:
          "DNS records are public by design, and they describe an organisation's infrastructure in surprising detail. A and AAAA records map names to IPv4/IPv6 addresses, CNAME aliases one name to another, MX records name the mail servers, NS records name the authoritative DNS servers, and TXT records carry verification strings and mail policy (SPF, DKIM, DMARC) that hint at which third-party services a company uses.\n\nBecause DNS is queried through resolvers and public datasets, reading it is passive: you learn the shape of someone's infrastructure without sending them a single packet. That is why every recon workflow, offensive and defensive, starts here.",
        keyPoints: [
          "A/AAAA = addresses, CNAME = alias, MX = mail, NS = DNS servers, TXT = policy/verification",
          "TXT records often reveal SaaS providers (mail, verification, chat tools)",
          "Reading DNS via resolvers is passive — no contact with the target",
        ],
        example: {
          title: "read a domain's public records",
          code: "dig example.com A\ndig example.com MX\ndig example.com TXT\n\n# No dig? nslookup works everywhere:\nnslookup -type=mx example.com",
          note: "example.com is reserved for documentation, so querying it is always safe. Try the same on a domain you own and see what you are publishing.",
        },
        links: [
          {
            label: "Cloudflare: What is DNS?",
            url: "https://www.cloudflare.com/learning/dns/what-is-dns/",
          },
        ],
      },
      {
        heading: "Domain registration and certificate transparency",
        explanation:
          "Every domain registration leaves a public record, queried through WHOIS or its modern successor RDAP: registrar, creation and expiry dates, name servers, and sometimes registrant details — though privacy services now redact personal data for most individuals. Registration dates alone are useful: a 'bank' domain created yesterday is a phishing red flag.\n\nTLS certificates are also public. Certificate Transparency logs record nearly every certificate issued, so searching crt.sh for a domain reveals subdomains that have certificates — including forgotten dev and staging hosts. Defenders monitor these logs for lookalike domains and shadow infrastructure; it is one of the highest-value passive sources in OSINT.",
        keyPoints: [
          "RDAP/WHOIS: registrar, dates, name servers; personal data usually redacted",
          "A brand-new domain impersonating a known brand is a classic phishing signal",
          "Certificate Transparency logs (crt.sh) expose subdomains passively",
        ],
        example: {
          title: "passive subdomain hints from certificate logs",
          code: "# In a browser:  https://crt.sh/?q=%25.example.com\n# (%25 is the URL-encoded % wildcard)\n\n# Or from a terminal, your own domain:\ncurl -s \"https://crt.sh/?q=%25.example.com&output=json\" | head -c 500",
          note: "You are querying the public CT log, not the target — this is passive research.",
        },
        links: [
          {
            label: "ICANN Lookup (RDAP)",
            url: "https://lookup.icann.org/",
          },
          {
            label: "crt.sh — Certificate Transparency search",
            url: "https://crt.sh/",
          },
        ],
      },
      {
        heading: "Username and footprint checks with catalog tools",
        explanation:
          "People reuse usernames, and each reuse links accounts together. Sherlock checks whether a username exists across hundreds of sites; theHarvester gathers emails, hosts and subdomains for a domain from public sources; Subfinder enumerates subdomains from passive datasets. All three are in the HackAtlas catalog, and all three are dual-use in the truest sense: the same run that maps your own exposure maps someone else's.\n\nTreat results as leads, not facts. A username existing on a site does not prove it is the same person, and passive datasets contain stale records for hosts that no longer exist. Verify before you conclude — and keep the target list to yourself, your organisation, or engagements with written authorisation.",
        keyPoints: [
          "Sherlock = username presence; theHarvester = domain emails/hosts; Subfinder = subdomains",
          "Existence ≠ identity: same username, different human is common",
          "Passive data goes stale — confirm before reporting",
        ],
        example: {
          title: "check your own footprint first",
          code: "# Your own username — see where it exists\nsherlock your-own-username\n\n# A domain you own — passive subdomain enumeration\nsubfinder -d example.com -silent",
          note: "Swap in your own username and domain. Finding your own forgotten accounts is the point of the exercise.",
        },
        tools: [
          {
            slug: "sherlock",
            name: "Sherlock",
            note: "Hunts a username across social networks — ideal for auditing your own reuse.",
          },
          {
            slug: "theharvester",
            name: "theHarvester",
            note: "Collects emails, subdomains and hosts for a domain from public sources.",
          },
          {
            slug: "subfinder",
            name: "Subfinder",
            note: "Fast passive subdomain enumeration from dozens of public datasets.",
          },
        ],
        links: [
          {
            label: "Sherlock on GitHub",
            url: "https://github.com/sherlock-project/sherlock",
          },
          {
            label: "Subfinder on GitHub",
            url: "https://github.com/projectdiscovery/subfinder",
          },
        ],
      },
      {
        heading: "Verification: triangulation beats a single hit",
        explanation:
          "OSINT fails when one source is treated as truth. Screenshots can be faked, profiles impersonated, records outdated, and two people can share a name and a city. Triangulation means confirming a claim through independent sources that could not all be wrong the same way: a subdomain in CT logs and in DNS and resolving today is real; a username match plus matching profile photo plus linked personal site is stronger than any one alone.\n\nKeep an evidence trail: source URL, date accessed, what it shows, and how confident you are. If you cannot show your working, you do not have intelligence — you have a rumour with extra steps.",
        keyPoints: [
          "Independent sources, not copies of the same source",
          "Date everything: pages change and records expire",
          "State confidence honestly — 'likely' and 'confirmed' are different findings",
        ],
      },
      {
        heading: "Responsible research: the rules that keep you safe",
        explanation:
          "Stay on the right side of three lines. Legal: do not access accounts or systems without authorisation, do not bypass paywalls or privacy controls, and know that harassment, stalking and doxxing laws apply to public data too. Ethical: minimise harm — if a finding could endanger someone, report it to the owner or platform instead of publishing it. Professional: work to a defined question, keep records, and delete personal data you no longer need.\n\nIf you find an organisation's exposed data while researching your own footprint, responsible disclosure — privately notifying the owner with enough detail to fix it — is the move that builds a career. Publishing it for clout is the move that ends one.",
        keyPoints: [
          "No unauthorised access, no bypassing privacy controls, no doxxing",
          "Found exposed data? Disclose privately to the owner first",
          "Collect the minimum personal data, keep it briefly, document your sources",
        ],
        tools: [
          {
            slug: "amass",
            name: "OWASP Amass",
            note: "Deeper attack-surface mapping for when you are authorised to map an organisation's assets properly.",
          },
        ],
      },
    ],
    quiz: [
      {
        question: "Which of these is passive OSINT?",
        options: [
          "Port-scanning a company's server",
          "Reading a domain's records in Certificate Transparency logs",
          "Trying default passwords on a login page",
          "Sending a phishing email to see who clicks",
        ],
        answer: 1,
        explanation:
          "CT logs are a public third-party record — you never touch the target. The other options interact with or attack the target directly.",
      },
      {
        question: "A domain's MX records tell you…",
        options: [
          "Which servers handle its email",
          "Where its website is hosted",
          "Who registered the domain",
          "Which TLS certificate it uses",
        ],
        answer: 0,
        explanation:
          "MX (mail exchange) records name the mail servers. Website addresses come from A/AAAA records; registration data from RDAP/WHOIS.",
      },
      {
        question: "Sherlock reports your target username exists on 40 sites. What have you proven?",
        options: [
          "All 40 accounts belong to the same person",
          "The person is careless about privacy",
          "Only that accounts with that name exist — identity still needs verification",
          "The accounts are all active",
        ],
        answer: 2,
        explanation:
          "Username existence is a lead, not identity. Different people reuse the same handle constantly; triangulate before concluding.",
      },
      {
        question: "While auditing your own domain you find a forgotten subdomain exposing a database backup. Best next step?",
        options: [
          "Download it to check how bad it is, then post about it",
          "Secure/remove it (or notify the owner privately if it is not yours) and document what you found",
          "Share the link so others can verify",
          "Ignore it — it is public, so it is fine",
        ],
        answer: 1,
        explanation:
          "Minimise harm: fix it if it is yours, disclose privately if it is not, and never spread exposed data further.",
      },
      {
        question: "Why do defenders monitor Certificate Transparency logs?",
        options: [
          "To steal competitors' certificates",
          "CT logs contain private keys",
          "New certificates reveal new subdomains and lookalike phishing domains early",
          "To speed up their own website",
        ],
        answer: 2,
        explanation:
          "Certificates are logged publicly at issuance, so CT monitoring gives early warning of shadow infrastructure and brand-impersonation domains. Private keys are never in the logs.",
      },
    ],
  },
  {
    slug: "blue-team-operations",
    title: "Blue Team Operations",
    tagline: "Detect, decide, respond",
    description:
      "Blue teams defend: they collect logs, watch networks, tune detections and run incident response when something gets through. This mission explains how security monitoring actually works, introduces Wazuh, Suricata and Lynis from the catalog, and walks the incident-response lifecycle every defender should know by heart.",
    difficulty: "Beginner",
    minutes: 60,
    accent: "#17e06e",
    objectives: [
      "Explain what a SOC monitors and why logs are its raw material",
      "Read a log line and extract who, what, when and outcome",
      "Describe what Wazuh (SIEM/XDR), Suricata (IDS/IPS) and Lynis (auditing) each do",
      "Explain false positives, false negatives and detection tuning",
      "Recite the incident-response lifecycle and the first triage questions",
    ],
    steps: [
      {
        heading: "The defender's job: assume breach, shorten the clock",
        explanation:
          "Modern defence starts from an honest premise: prevention eventually fails. Someone clicks, a patch lags, a credential leaks. The blue team's job is to make sure that when it happens, the organisation notices in minutes rather than months, understands the scope, and contains it before it becomes a catastrophe. Security people call the gap 'dwell time', and shrinking it is the whole game.\n\nThat work happens in a Security Operations Centre (SOC) — sometimes a room, sometimes one person with good tooling. Its raw material is telemetry: logs from servers, endpoints, firewalls and cloud services, plus network traffic metadata. No logs, no visibility; no visibility, no detection.",
        keyPoints: [
          "Prevention fails eventually — detection speed is the metric that matters",
          "Telemetry (logs + network metadata) is the SOC's raw material",
          "Dwell time = how long an attacker stays undetected; defenders shrink it",
        ],
      },
      {
        heading: "Logs: reading the machine's diary",
        explanation:
          "Every system writes a diary. Authentication logs record who logged in, from where, and whether it worked. Web server logs record every request. Operating systems record process starts, file changes and errors. A useful log line answers four questions: when, who or what, what happened, and what was the outcome.\n\nDefenders care about two properties above all: completeness (are the important events actually being recorded and shipped somewhere safe?) and integrity (could an attacker who compromises a machine erase the evidence? — which is why logs are forwarded to a central collector in near real time).",
        keyPoints: [
          "Good log line: timestamp, actor, action, outcome",
          "Centralise logs off the machine so attackers cannot erase them",
          "Clocks must agree (NTP) or timelines fall apart during an incident",
        ],
        example: {
          title: "synthetic authentication log — spot the story",
          code: "Jun 12 02:14:07 web01 sshd[2214]: Failed password for admin from 203.0.113.9 port 51022\nJun 12 02:14:09 web01 sshd[2214]: Failed password for admin from 203.0.113.9 port 51024\nJun 12 02:14:11 web01 sshd[2214]: Failed password for root  from 203.0.113.9 port 51026\nJun 12 02:14:13 web01 sshd[2214]: Accepted password for deploy from 198.51.100.7 port 44210\nJun 12 09:31:55 web01 sshd[3102]: Accepted publickey for deploy from 192.168.1.42 port 53124",
          note: "Invented lines, realistic shape. 2 a.m. password failures for admin/root from a documentation-range address = brute-force noise. The 'Accepted password' from a different external address minutes later is the line that should wake someone up. The 09:31 key-based login from the LAN looks like normal work.",
        },
      },
      {
        heading: "SIEM and Wazuh: one place to see everything",
        explanation:
          "Reading logs machine by machine does not scale. A SIEM (Security Information and Event Management) platform collects logs centrally, normalises them into common fields, correlates events across sources, and raises alerts when patterns match rules — 'five failed logins then a success', 'a user logging in from two countries an hour apart'. Analysts work the alert queue instead of grepping raw files.\n\nWazuh, in the HackAtlas catalog, is a free open-source platform in this space: lightweight agents on endpoints collect logs, file-integrity changes and vulnerability data; a central manager analyses them against rules mapped to frameworks like MITRE ATT&CK; a dashboard presents alerts. It is a realistic way to build a home-lab SOC and learn the workflow employers use.",
        keyPoints: [
          "SIEM = collect, normalise, correlate, alert — across all sources at once",
          "Correlation is the superpower: weak signals combine into strong alerts",
          "Wazuh agents + manager + dashboard is a complete open-source stack",
        ],
        tools: [
          {
            slug: "wazuh",
            name: "Wazuh",
            note: "Open-source SIEM/XDR: log analysis, file-integrity monitoring and vulnerability detection in one platform.",
          },
        ],
        links: [
          {
            label: "Wazuh documentation",
            url: "https://documentation.wazuh.com/current/index.html",
          },
        ],
      },
      {
        heading: "Network monitoring and Suricata: watching the wire",
        explanation:
          "Endpoints lie when compromised; the network is harder to fake. Network monitoring watches traffic flows — who talks to whom, how much, how often — and an IDS (Intrusion Detection System) inspects traffic against signatures of known attacks and behavioural rules. An IPS goes one step further and can block matching traffic inline.\n\nSuricata, also in the catalog, is a high-performance open-source IDS/IPS and network security monitor. It matches traffic against community rule sets, extracts file and TLS metadata, and emits structured JSON alerts (EVE log) that feed straight into a SIEM. Remember the packet skills from Network Analysis? This is those skills, automated and running around the clock.",
        keyPoints: [
          "IDS detects and alerts; IPS can also block inline",
          "Signatures catch known attacks; behaviour/flow analysis catches odd shapes",
          "Suricata's EVE JSON alerts are built to feed a SIEM like Wazuh",
        ],
        example: {
          title: "what a Suricata alert stream looks like (synthetic)",
          code: "# /var/log/suricata/fast.log — invented example line\n06/12/2026-02:15:01.123456  [**] [1:2024001:1] ET SCAN Potential SSH Scan [**]\n  [Classification: Attempted Information Leak] [Priority: 2]\n  {TCP} 203.0.113.9:51022 -> 192.168.1.10:22",
          note: "Rule ID, message, classification, priority and the flow. On its own it is noise; correlated with the auth log from the previous step, it is a story.",
        },
        tools: [
          {
            slug: "suricata",
            name: "Suricata",
            note: "Open-source IDS/IPS and network security monitoring with structured JSON output.",
          },
          {
            slug: "wireshark",
            name: "Wireshark",
            note: "When an alert fires, packet capture is how you verify exactly what crossed the wire.",
          },
        ],
        links: [
          {
            label: "Suricata documentation",
            url: "https://docs.suricata.io/en/latest/",
          },
        ],
      },
      {
        heading: "Hardening and Lynis: shrink what can be attacked",
        explanation:
          "Detection is easier when there is less to attack. Hardening means removing unused services, enforcing strong authentication, patching promptly, and configuring systems to secure defaults. A security audit checks a machine against hundreds of such controls and reports what is weak, in priority order.\n\nLynis, in the catalog, is the classic open-source auditor for Linux and Unix: run it on your own machine and it inspects authentication, file permissions, kernel settings, installed packages and more, ending with a hardening index and concrete suggestions. Running it on a fresh install and working the list is one of the best defender exercises there is.",
        keyPoints: [
          "Hardening = fewer services, strong auth, patched, secure defaults",
          "Audits turn 'is this machine safe?' into a prioritised checklist",
          "Re-audit after changes — configuration drifts over time",
        ],
        example: {
          title: "audit your own Linux machine",
          code: "# Install Lynis from your distro, then:\nsudo lynis audit system\n\n# Read the warnings and suggestions sections first —\n# they are ordered by impact, not alphabetically.",
          note: "Safe to run on your own system: Lynis inspects and reports, it does not change settings for you.",
        },
        tools: [
          {
            slug: "lynis",
            name: "Lynis",
            note: "Battle-tested security auditing and hardening guidance for Linux/Unix systems.",
          },
        ],
        links: [
          {
            label: "Lynis by CISOfy",
            url: "https://cisofy.com/lynis/",
          },
        ],
      },
      {
        heading: "Detection quality: false positives and tuning",
        explanation:
          "A detection that cries wolf gets ignored, and an ignored detection is worse than none because it creates false confidence. False positives (alerts on benign activity) drown analysts; false negatives (missed attacks) are silent failures. Tuning is the continuous work of adjusting rules, thresholds and allowlists so alerts are rare enough to trust and sensitive enough to matter.\n\nFrameworks keep this honest. MITRE ATT&CK catalogues real attacker techniques (phishing, credential dumping, lateral movement…), so a team can ask 'which techniques can we actually detect?' instead of collecting rules at random. Coverage mapped to attacker behaviour beats alert volume every time.",
        keyPoints: [
          "False positives kill trust; false negatives kill quietly",
          "Tuning is continuous, not a one-time setup task",
          "MITRE ATT&CK maps detection coverage to real attacker techniques",
        ],
        links: [
          {
            label: "MITRE ATT&CK",
            url: "https://attack.mitre.org/",
          },
        ],
      },
      {
        heading: "Threat detection in practice: triage",
        explanation:
          "An alert fires. Triage is the disciplined first pass: Is this real? What asset and user are involved, and how important are they? What happened immediately before and after? Is it still happening? A single failed login is weather; a success after fifty failures, followed by a new admin account, is climate.\n\nGood triage writes things down as it goes — timestamps, evidence, decisions — because memory under pressure is unreliable and the record becomes the incident timeline. Escalate early rather than heroically late: a false alarm costs minutes, a missed breach costs the organisation.",
        keyPoints: [
          "Triage: real? which asset/user? before/after? still happening?",
          "Context separates noise from incident — correlate, don't just read the alert",
          "Document as you go; escalate early",
        ],
      },
      {
        heading: "Incident response: the lifecycle",
        explanation:
          "When triage confirms an incident, response follows a lifecycle described by NIST SP 800-61: Preparation (plans, tooling, backups — done long before), Detection & Analysis (confirm and scope it), Containment (stop the spread — isolate hosts, disable accounts — while preserving evidence), Eradication (remove the attacker's access and malware), Recovery (restore systems to trusted operation), and Lessons Learned (what do we change so this is harder next time?).\n\nTwo instincts separate professionals: preserve evidence before wiping anything (you cannot scope what you destroyed), and communicate early with the people who own the business decisions. The technical fix is often the easy part.",
        keyPoints: [
          "Prepare → Detect/Analyse → Contain → Eradicate → Recover → Lessons learned",
          "Contain first, but preserve evidence before rebuilding",
          "Backups you have never restored are a hope, not a plan",
        ],
        links: [
          {
            label: "NIST SP 800-61 Rev. 2 — Computer Security Incident Handling Guide",
            url: "https://csrc.nist.gov/pubs/sp/800/61/r2/upd1/final",
          },
          {
            label: "NIST Cybersecurity Framework",
            url: "https://www.nist.gov/cyberframework",
          },
        ],
      },
    ],
    quiz: [
      {
        question: "Why are logs forwarded to a central collector in near real time?",
        options: [
          "To make the original machine faster",
          "So an attacker who compromises a machine cannot erase the evidence, and events can be correlated across sources",
          "Because local disks cannot store text",
          "To satisfy the SIEM vendor's licensing",
        ],
        answer: 1,
        explanation:
          "Centralisation protects evidence from tampering on a compromised host and enables cross-source correlation — the core SIEM value.",
      },
      {
        question: "What is the difference between an IDS and an IPS?",
        options: [
          "An IDS is for Linux, an IPS is for Windows",
          "An IDS detects and alerts; an IPS can also block traffic inline",
          "An IPS only monitors email",
          "There is no difference",
        ],
        answer: 1,
        explanation:
          "Suricata can run in either mode: passive detection (IDS) or inline prevention (IPS). Blocking power comes with the risk of blocking legitimate traffic.",
      },
      {
        question: "A rule alerts 500 times a day on normal admin activity. The main risk is…",
        options: [
          "The disk fills with alerts",
          "Analysts learn to ignore it, so a real attack hiding in the noise gets missed",
          "The attacker sees the alerts",
          "The rule becomes a false negative automatically",
        ],
        answer: 1,
        explanation:
          "Alert fatigue is a detection failure mode: false positives destroy trust in the queue. Tuning or retiring noisy rules is real security work.",
      },
      {
        question: "During an incident, what should happen before wiping and rebuilding a compromised server?",
        options: [
          "Nothing — speed is everything",
          "Post about it publicly",
          "Contain it and preserve evidence so you can scope what the attacker touched",
          "Pay any ransom demand immediately",
        ],
        answer: 2,
        explanation:
          "Containment stops spread; evidence preservation lets you determine scope (other hosts, stolen data, persistence). Rebuilding first destroys both answers.",
      },
      {
        question: "Lynis is best described as…",
        options: [
          "A network intrusion prevention system",
          "A security auditor that checks a Linux/Unix system against hardening controls",
          "A password cracker",
          "A SIEM dashboard",
        ],
        answer: 1,
        explanation:
          "Lynis inspects configuration — auth, permissions, kernel, packages — and reports prioritised hardening suggestions. It audits; it does not monitor traffic or collect logs.",
      },
    ],
  },
  {
    slug: "web-security-fundamentals",
    title: "Web Security Fundamentals",
    tagline: "How the web breaks, and how to build it so it doesn't",
    description:
      "Every web vulnerability is a misunderstanding between browser, server and user about who is trusted to say what. This mission builds the model — HTTP, HTTPS, cookies, sessions, authentication — then walks the classic vulnerability classes from the defender's side, with OWASP ZAP and sqlmap introduced conceptually and secure-coding habits to take away.",
    difficulty: "Beginner",
    minutes: 65,
    accent: "#8b5cf6",
    objectives: [
      "Read an HTTP request/response and explain methods and status codes",
      "Explain what HTTPS/TLS does and does not protect",
      "Describe cookies, sessions and token-based authentication",
      "Recognise XSS, SQL injection, CSRF and broken access control conceptually",
      "Apply core secure-coding defences and know where OWASP guidance lives",
    ],
    steps: [
      {
        heading: "HTTP: requests, responses, and no memory",
        explanation:
          "HTTP is a text protocol of requests and responses. The browser asks with a method (GET to read, POST to submit, PUT/PATCH to update, DELETE to remove), a path, headers carrying metadata, and sometimes a body. The server answers with a status code — 200 OK, 301/302 redirect, 401/403 auth problems, 404 not found, 500 server error — plus headers and a body.\n\nThe defining trait: HTTP is stateless. Each request is independent; the server has no built-in memory of the last one. Everything that feels like a 'logged-in session' is a trick layered on top, usually cookies — which is why understanding them is understanding web security.",
        keyPoints: [
          "Methods: GET reads, POST submits; safe methods should not change state",
          "Status families: 2xx success, 3xx redirect, 4xx client error, 5xx server error",
          "HTTP is stateless — sessions are an application-level invention",
        ],
        example: {
          title: "synthetic HTTP exchange",
          code: "GET /account HTTP/1.1\nHost: example.com\nCookie: session=9f2c…(opaque value)\nAccept: text/html\n\nHTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\nSet-Cookie: session=9f2c…; HttpOnly; Secure; SameSite=Lax\n\n<!doctype html> …the account page…",
          note: "example.com is reserved for documentation. Note the cookie attributes on Set-Cookie — the next steps explain why each one exists.",
        },
        links: [
          {
            label: "MDN: An overview of HTTP",
            url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview",
          },
        ],
      },
      {
        heading: "HTTPS: TLS, certificates and trust",
        explanation:
          "HTTPS is HTTP inside TLS encryption. Before any HTTP flows, browser and server perform a TLS handshake: the server presents a certificate binding its domain name to a public key, signed by a certificate authority the browser trusts; the two sides negotiate session keys; from then on the traffic is encrypted and tamper-evident. Free automated certificates from Let's Encrypt made this the default for the whole web.\n\nKnow the boundary: TLS protects data in transit between browser and server. It does not make the server honest, the site safe, or the content true — a phishing site can have a perfectly valid certificate. The padlock means 'private conversation with whoever holds this domain', nothing more.",
        keyPoints: [
          "TLS = encryption + integrity + server identity via certificates",
          "Certificate authorities vouch for domain ownership, not honesty",
          "HTTPS does not protect data once it reaches the server (or a compromised device)",
        ],
        example: {
          title: "inspect a site's response headers (read-only, safe)",
          code: "curl -I https://example.com\n\n# Look for: strict-transport-security (HSTS),\n# content-security-policy, x-content-type-options",
          note: "A HEAD request asks for headers only. Try it on sites you own to audit your own security headers.",
        },
        links: [
          {
            label: "Let's Encrypt: How It Works",
            url: "https://letsencrypt.org/how-it-works/",
          },
          {
            label: "MDN: Web security",
            url: "https://developer.mozilla.org/en-US/docs/Web/Security",
          },
        ],
      },
      {
        heading: "Cookies and sessions: how 'logged in' works",
        explanation:
          "A cookie is a small name=value pair the server asks the browser to store and send back with future requests to that site. For login sessions, the value is a long random session ID; the server keeps the actual session data (who you are, when it expires) and the cookie is just the claim ticket. Steal the ticket, become the user — which is why session IDs must be unpredictable, transmitted only over HTTPS, and invalidated at logout.\n\nThree attributes do heavy lifting. HttpOnly hides the cookie from JavaScript, blunting XSS theft. Secure restricts it to HTTPS. SameSite controls whether the cookie rides along on cross-site requests, which is the main modern defence against CSRF. Token-based auth (like JWTs in an Authorization header) follows the same logic with different trade-offs — whoever presents the token is believed.",
        keyPoints: [
          "Session cookie = claim ticket; the real data lives server-side",
          "HttpOnly, Secure and SameSite each close a specific attack path",
          "Bearer tokens: possession is identity — protect and expire them",
        ],
        links: [
          {
            label: "MDN: Using HTTP cookies",
            url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies",
          },
        ],
      },
      {
        heading: "Authentication: proving who you are",
        explanation:
          "Authentication answers 'who are you?'; authorisation answers 'what may you do?' — confusing them causes real breaches. Passwords must never be stored directly: servers store a slow, salted hash (bcrypt, scrypt or Argon2) so a database leak does not hand attackers usable passwords, and each password's unique salt defeats precomputed rainbow tables.\n\nBecause passwords get phished and reused, multi-factor authentication (MFA) adds a second proof — an authenticator app code, a hardware key, a passkey. Passkeys, built on public-key cryptography, are phishing-resistant by design because the credential is bound to the real site's domain. Rate limiting and breach-password screening round out a sane login system.",
        keyPoints: [
          "Authentication ≠ authorisation; check both, on every request",
          "Store passwords as slow salted hashes (Argon2/bcrypt), never plaintext or fast hashes",
          "MFA and passkeys blunt phishing and credential stuffing",
        ],
        links: [
          {
            label: "MDN: HTTP authentication",
            url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Authentication",
          },
          {
            label: "OWASP Cheat Sheet Series",
            url: "https://cheatsheetseries.owasp.org/",
          },
        ],
      },
      {
        heading: "Injection and XSS: when data becomes code",
        explanation:
          "The classic web bugs share one root cause: untrusted data is interpreted as instructions. In SQL injection, user input pasted into a database query changes the query's meaning. In cross-site scripting (XSS), user input rendered into a page executes as JavaScript in another visitor's browser. The fixes are equally classic: parameterised queries (prepared statements) keep data out of the SQL grammar entirely, and context-aware output encoding keeps data inert in HTML.\n\nTools like sqlmap automate detecting SQL injection, and scanners probe for XSS — but they belong on systems you own or are explicitly authorised to test, such as your own apps and deliberately vulnerable practice labs. The defensive lesson travels everywhere: never build queries or pages by string-concatenating user input.",
        keyPoints: [
          "Root cause: data interpreted as code (SQL, HTML/JS, shell…)",
          "Fixes: parameterised queries, output encoding, input validation as a second layer",
          "Test only your own systems or authorised labs — never random websites",
        ],
        tools: [
          {
            slug: "sqlmap",
            name: "sqlmap",
            note: "Automates SQL-injection detection and exploitation — a lab/own-systems tool for verifying your fixes actually hold.",
          },
          {
            slug: "owasp-zap",
            name: "OWASP ZAP",
            note: "Free web app scanner and intercepting proxy from OWASP; passive mode observes, active mode attacks — authorisation required.",
          },
        ],
        links: [
          {
            label: "OWASP Top 10",
            url: "https://owasp.org/www-project-top-ten/",
          },
        ],
      },
      {
        heading: "CSRF and broken access control: trusted requests, wrong user",
        explanation:
          "Cross-site request forgery (CSRF) abuses the cookie claim ticket: a malicious page tricks your browser into sending a request to a site where you are logged in, and the browser helpfully attaches your cookies. Defences: SameSite cookies, anti-CSRF tokens that a foreign site cannot know, and requiring re-authentication for sensitive actions.\n\nBroken access control is the OWASP Top 10's number-one category for a reason: the app authenticates you correctly, then forgets to check whether this record is yours. Changing an ID in a URL from your invoice to someone else's (an IDOR) should return 403 — if it returns their invoice, the server trusted the client. The rule: authorise on the server, per object, per request. Hiding a button in the UI is not a control.",
        keyPoints: [
          "CSRF rides your cookies; SameSite + anti-CSRF tokens stop it",
          "IDOR = changing an ID to reach someone else's data",
          "Authorisation checks belong on the server for every object, every time",
        ],
        links: [
          {
            label: "OWASP Web Security Testing Guide",
            url: "https://owasp.org/www-project-web-security-testing-guide/",
          },
        ],
      },
      {
        heading: "Testing tools, used responsibly",
        explanation:
          "OWASP ZAP sits between your browser and your application as an intercepting proxy: in passive mode it observes traffic and flags issues like missing security headers; in active mode it sends attack payloads to probe for injection, XSS and more. That active mode is an attack by any reasonable definition — run it against your own builds, staging environments and practice labs (OWASP Juice Shop is the famous deliberately-vulnerable one), never against sites you do not own or lack written permission to test.\n\nUsed that way, scanning becomes a development habit: proxy your own app, fix what ZAP flags, re-scan, and add the checks to CI so regressions get caught before release. That loop — build, test your own work, fix — is how web security skills are actually earned.",
        keyPoints: [
          "Passive scanning observes; active scanning attacks — permission decides which is legal",
          "Practice on your own apps and purpose-built vulnerable labs",
          "Automate scans in CI so fixed bugs stay fixed",
        ],
        tools: [
          {
            slug: "owasp-zap",
            name: "OWASP ZAP",
            note: "Start with passive mode against your own local app; graduate to active scans in a lab.",
          },
          {
            slug: "nikto",
            name: "Nikto",
            note: "Long-running web server scanner for dangerous files, outdated software and misconfigurations — own systems only.",
          },
          {
            slug: "nuclei",
            name: "Nuclei",
            note: "Template-based scanner for known issues; powerful, and strictly for authorised targets.",
          },
        ],
        links: [
          {
            label: "OWASP ZAP project",
            url: "https://owasp.org/www-project-zap/",
          },
        ],
      },
      {
        heading: "Secure coding: the habits that prevent most of it",
        explanation:
          "Most web breaches are prevented by a short list of habits applied consistently: parameterise every query; encode output for its context; validate input against an allowlist; authenticate and authorise on the server; hash passwords with Argon2/bcrypt; set HttpOnly, Secure, SameSite on session cookies; serve everything over HTTPS with HSTS; add a Content-Security-Policy; keep dependencies patched; and log security events without logging secrets.\n\nYou do not need to memorise this from a mission page — the OWASP Cheat Sheet Series has a focused, maintained page for each topic, written for developers. Bookmark it, and treat 'check the cheat sheet' as a reflex whenever you build login, sessions, file upload or anything touching user data.",
        keyPoints: [
          "Parameterise, encode, validate, authorise server-side — the big four",
          "Security headers (HSTS, CSP) are cheap, high-value defaults",
          "OWASP Cheat Sheets are the working developer's reference",
        ],
        links: [
          {
            label: "OWASP Cheat Sheet Series",
            url: "https://cheatsheetseries.owasp.org/",
          },
          {
            label: "OWASP Top 10",
            url: "https://owasp.org/www-project-top-ten/",
          },
        ],
      },
    ],
    quiz: [
      {
        question: "HTTP is described as stateless. What does that mean for login sessions?",
        options: [
          "Servers cannot have user accounts",
          "Each request is independent, so sessions are layered on top — typically via a cookie carrying a session ID",
          "Browsers must re-download every page twice",
          "Passwords are sent with every request automatically",
        ],
        answer: 1,
        explanation:
          "HTTP itself remembers nothing between requests. The session cookie is the claim ticket that lets the server recognise you across requests.",
      },
      {
        question: "A phishing site shows a valid padlock (HTTPS). Is that possible?",
        options: [
          "No — certificates are only issued to honest sites",
          "Yes — a certificate proves domain control and encrypts traffic; it says nothing about the site's honesty",
          "Only if your browser is outdated",
          "Yes, but only on mobile",
        ],
        answer: 1,
        explanation:
          "TLS gives a private, tamper-evident connection to whoever holds the domain. Verifying you are on the right domain is still your job.",
      },
      {
        question: "Which cookie attribute stops JavaScript from reading the session cookie?",
        options: ["Secure", "SameSite", "HttpOnly", "Path"],
        answer: 2,
        explanation:
          "HttpOnly hides the cookie from document.cookie, blunting XSS session theft. Secure limits it to HTTPS; SameSite governs cross-site sending (CSRF defence).",
      },
      {
        question: "What is the correct primary defence against SQL injection?",
        options: [
          "Blocking the word 'SELECT' in input",
          "Parameterised queries / prepared statements so input can never change the query structure",
          "Hiding error messages",
          "Renaming the database tables",
        ],
        answer: 1,
        explanation:
          "Parameterisation separates code from data at the protocol level. Blacklists and hidden errors are, at best, speed bumps.",
      },
      {
        question: "You change /invoice/1042 to /invoice/1043 and see another customer's invoice. This is…",
        options: [
          "Cross-site scripting",
          "A TLS failure",
          "Broken access control (IDOR) — the server never checked the record was yours",
          "Normal behaviour for logged-in users",
        ],
        answer: 2,
        explanation:
          "Authentication worked; authorisation did not. Per-object, server-side checks on every request are the fix — and this category tops the OWASP Top 10.",
      },
    ],
  },
];

export function getLearningMission(slug: string): LearningMission | undefined {
  return LEARNING_MISSIONS.find((m) => m.slug === slug);
}
