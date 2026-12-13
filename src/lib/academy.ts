/**
 * Command Academy corpus — a searchable, educational command reference.
 *
 * Every entry is synthetic and safe to study: examples use invented hosts,
 * users and files, outputs show the real shape of the tool's output, and
 * nothing here executes. Flags and output formats follow the upstream
 * documentation linked from each entry. The standing rule of the Academy:
 * only ever run diagnostic or security commands against systems you own or
 * are explicitly authorised to test.
 */

export const ACADEMY_CATEGORIES = [
  "Linux Fundamentals",
  "Networking",
  "System Administration",
  "Network Diagnostics",
  "Defensive Security",
  "Security Analysis",
] as const;

export type AcademyCategory = (typeof ACADEMY_CATEGORIES)[number];

export type AcademyDifficulty = "Beginner" | "Intermediate" | "Advanced";

export interface AcademyEntry {
  id: string;
  /** The command name, e.g. "grep" or "openssl s_client". */
  command: string;
  title: string;
  category: AcademyCategory;
  difficulty: AcademyDifficulty;
  /** What it does and when you reach for it. */
  summary: string;
  /** General form, with placeholders in <angle brackets>. */
  syntax: string;
  /** Flag/argument breakdown: [token, meaning] pairs, in example order. */
  args: [string, string][];
  /** Synthetic example command — invented hosts/files, safe to study. */
  example: string;
  /** Synthetic output in the real tool's format. */
  exampleOutput: string;
  mistakes: string[];
  safety: string;
  docs: { label: string; url: string };
  tags: string[];
}

export const ACADEMY_ENTRIES: AcademyEntry[] = [
  /* ================= Linux Fundamentals ================= */
  {
    id: "ls",
    command: "ls",
    title: "List directory contents — long, human-readable, newest first",
    category: "Linux Fundamentals",
    difficulty: "Beginner",
    summary:
      "The first command on any unfamiliar system. Long format shows permissions, owner, size and modification time; sorting by time surfaces what changed most recently — often the fastest clue when something just broke.",
    syntax: "ls [options] [path...]",
    args: [
      ["-l", "Long format: permissions, link count, owner, group, size, date, name"],
      ["-a", "Include dotfiles (hidden files starting with .)"],
      ["-h", "Human-readable sizes (4.0K, 1.2M) instead of raw bytes"],
      ["-t", "Sort by modification time, newest first"],
      ["/var/log", "Directory to list; omit it to list the current directory"],
    ],
    example: "ls -laht /var/log",
    exampleOutput:
      "total 8.4M\ndrwxr-xr-x  9 root   root   4.0K Dec 12 09:14 .\n-rw-r-----  1 syslog adm    812K Dec 12 09:14 syslog\n-rw-r-----  1 root   adm    210K Dec 12 09:02 auth.log\ndrwxr-xr-x  2 root   root   4.0K Dec 11 22:41 nginx",
    mistakes: [
      "Reading the first column wrong: d = directory, - = regular file, l = symlink; the next nine characters are rwx for owner/group/others.",
      "Forgetting -a and concluding a config file 'does not exist' when it is simply a dotfile.",
    ],
    safety: "Read-only and safe anywhere you have permission to look. Listing other users' home directories on a shared system is a privacy question, not a technical one.",
    docs: { label: "ls(1) man page", url: "https://man7.org/linux/man-pages/man1/ls.1.html" },
    tags: ["files", "directory", "permissions", "listing"],
  },
  {
    id: "cat",
    command: "cat",
    title: "Print a file — and number its lines",
    category: "Linux Fundamentals",
    difficulty: "Beginner",
    summary:
      "Concatenates files to standard output. Perfect for short config files; for anything long, reach for less or tail instead so the output does not scroll past unread.",
    syntax: "cat [options] <file...>",
    args: [
      ["-n", "Number every output line"],
      ["/etc/os-release", "File to print; several files are printed back to back"],
    ],
    example: "cat -n /etc/os-release",
    exampleOutput:
      '     1\tPRETTY_NAME="Debian GNU/Linux 12 (bookworm)"\n     2\tNAME="Debian GNU/Linux"\n     3\tVERSION_ID="12"\n     4\tID=debian',
    mistakes: [
      "cat-ing a binary file and garbling the terminal — run file first if you are unsure, or use strings.",
      "Using cat file | grep pattern when grep pattern file does the same job (the classic 'useless use of cat').",
    ],
    safety: "Read-only. Be careful where output lands: cat-ing a secrets file into a shared terminal or screenshot leaks it just as surely as copying it.",
    docs: { label: "cat(1) man page", url: "https://man7.org/linux/man-pages/man1/cat.1.html" },
    tags: ["files", "read", "config", "output"],
  },
  {
    id: "grep",
    command: "grep",
    title: "Search text for a pattern, recursively, with line numbers",
    category: "Linux Fundamentals",
    difficulty: "Beginner",
    summary:
      "The workhorse of log and config archaeology. Recursive, case-insensitive search with line numbers turns 'somewhere in /etc' into an exact file and line in one command.",
    syntax: "grep [options] <pattern> [file...]",
    args: [
      ["-r", "Recurse into directories"],
      ["-i", "Ignore case while matching"],
      ["-n", "Prefix each match with its line number"],
      ["-E", "Extended regular expressions (|, +, ?, groups without backslashes)"],
      ["'failed|denied'", "The pattern — quoted so the shell does not interpret |"],
      ["/var/log/auth.log", "File (or directory, with -r) to search"],
    ],
    example: "grep -rinE 'failed|denied' /var/log/auth.log",
    exampleOutput:
      "412:Dec 12 08:57:11 atlas sshd[2214]: Failed password for invalid user admin from 192.0.2.44 port 51234 ssh2\n418:Dec 12 08:57:19 atlas sshd[2214]: Failed password for invalid user admin from 192.0.2.44 port 51240 ssh2",
    mistakes: [
      "Unquoted patterns: the shell expands *, | and $ before grep ever sees them. Always quote.",
      "Forgetting -i and missing 'Failed' while searching for 'failed'.",
      "Grepping huge binary logs without -a/--text or a time window and waiting forever.",
    ],
    safety: "Read-only. Log files often contain usernames and IP addresses — treat grep output as sensitive when you share it.",
    docs: { label: "grep(1) man page", url: "https://man7.org/linux/man-pages/man1/grep.1.html" },
    tags: ["search", "logs", "regex", "text"],
  },
  {
    id: "find",
    command: "find",
    title: "Find files by name, age, size or permission",
    category: "Linux Fundamentals",
    difficulty: "Intermediate",
    summary:
      "Walks a directory tree testing each file against expressions you supply. Indispensable for locating configs, recent changes, oversized files — and, defensively, world-writable files that should not exist.",
    syntax: "find <path...> [tests] [actions]",
    args: [
      ["/etc", "Starting directory for the walk"],
      ["-name '*.conf'", "Basename matches this glob (quoted, so find expands it, not the shell)"],
      ["-mtime -7", "Modified less than 7 days ago (-7 = under 7, +7 = over 7, 7 = exactly)"],
      ["-type f", "Regular files only (d = directories, l = symlinks)"],
      ["-print", "Print matching paths — the default action, shown for clarity"],
    ],
    example: "find /etc -name '*.conf' -mtime -7 -type f",
    exampleOutput: "/etc/nginx/nginx.conf\n/etc/ssh/sshd_config.d/10-hardening.conf\n/etc/fail2ban/jail.local",
    mistakes: [
      "Unquoted globs: find /etc -name *.conf lets the shell expand *.conf in the current directory first.",
      "Reaching for -exec rm {} \\; before running the same find without it to preview exactly what matches.",
      "Searching from / as a normal user and drowning in 'Permission denied' — add 2>/dev/null when that noise is expected.",
    ],
    safety: "Searching is read-only, but find is often paired with destructive actions (-delete, -exec). Always preview matches first, and never run a destructive find you have not dry-run.",
    docs: { label: "find(1) man page", url: "https://man7.org/linux/man-pages/man1/find.1.html" },
    tags: ["files", "search", "permissions", "cleanup"],
  },
  {
    id: "chmod",
    command: "chmod",
    title: "Change file permissions — read the numbers first",
    category: "Linux Fundamentals",
    difficulty: "Beginner",
    summary:
      "Sets who may read, write and execute a file. Octal digits sum r=4, w=2, x=1 for owner, group and others: 600 means owner read/write, nobody else anything — the correct mode for private keys and secrets.",
    syntax: "chmod [options] <mode> <file...>",
    args: [
      ["600", "Octal mode: owner rw- (4+2), group --- (0), others --- (0)"],
      ["~/.ssh/id_ed25519", "File to change; SSH refuses keys with looser permissions"],
    ],
    example: "chmod 600 ~/.ssh/id_ed25519 && ls -l ~/.ssh/id_ed25519",
    exampleOutput: "-rw------- 1 learner learner 411 Dec 12 09:20 /home/learner/.ssh/id_ed25519",
    mistakes: [
      "chmod 777 to 'fix' a permission error — it fixes access by removing protection entirely. Find the real owner/group problem instead.",
      "Forgetting directories need x (execute) to be entered; 600 on a directory locks everyone, including you, out of listing its contents usefully.",
      "Applying -R recursively to a tree where files and directories need different modes.",
    ],
    safety: "Changing permissions on your own files is routine; loosening permissions on system files or other people's data can create a real vulnerability. Prefer the least access that works.",
    docs: { label: "chmod(1) man page", url: "https://man7.org/linux/man-pages/man1/chmod.1.html" },
    tags: ["permissions", "security", "ssh", "files"],
  },
  {
    id: "tail",
    command: "tail",
    title: "Watch a log file live as new lines arrive",
    category: "Linux Fundamentals",
    difficulty: "Beginner",
    summary:
      "Prints the end of a file; with -f it keeps following as new lines are appended. The standard way to watch a service react while you test it in another terminal.",
    syntax: "tail [options] <file>",
    args: [
      ["-n 50", "Start with the last 50 lines (default is 10)"],
      ["-f", "Follow: keep printing new lines until you press Ctrl+C"],
      ["/var/log/nginx/error.log", "Log file to watch"],
    ],
    example: "tail -n 50 -f /var/log/nginx/error.log",
    exampleOutput:
      "2026/12/12 09:21:04 [error] 1180#1180: *42 connect() failed (111: Connection refused) while connecting to upstream, client: 192.0.2.10, request: \"GET /api HTTP/1.1\"\n2026/12/12 09:21:07 [notice] 1180#1180: signal process started",
    mistakes: [
      "tail -f on a log that gets rotated: the file is replaced and tail keeps watching the old one. Use -F to follow by name and reopen after rotation.",
      "Watching the wrong log — many services log to the systemd journal instead of a file (see journalctl).",
    ],
    safety: "Read-only. Logs can contain tokens, IPs and usernames; be mindful of screenshots and screen-shares while following one.",
    docs: { label: "tail(1) man page", url: "https://man7.org/linux/man-pages/man1/tail.1.html" },
    tags: ["logs", "monitoring", "files"],
  },
  {
    id: "tar",
    command: "tar",
    title: "Archive and extract directory trees",
    category: "Linux Fundamentals",
    difficulty: "Beginner",
    summary:
      "Bundles a directory tree into one archive file, optionally compressed. The flags read as a sentence: Create, gZip, File. Listing an archive before extracting it is a habit that prevents nasty surprises.",
    syntax: "tar <operation>[options] <archive> [paths...]",
    args: [
      ["-c", "Create a new archive (-x extracts, -t lists contents)"],
      ["-z", "Compress with gzip (.tar.gz); -J is xz, -j is bzip2"],
      ["-f backup.tar.gz", "Archive filename — must come last among bundled flags that take a value"],
      ["-v", "Verbose: list each file as it is processed"],
      ["~/project", "Path to archive, stored relative to your home directory"],
    ],
    example: "tar -czvf backup.tar.gz ~/project && tar -tzf backup.tar.gz | head",
    exampleOutput:
      "project/\nproject/README.md\nproject/src/\nproject/src/main.py\nproject/\nproject/README.md\nproject/src/\nproject/src/main.py",
    mistakes: [
      "tar -czf with the filename in the wrong slot: -f consumes the next argument, so order matters.",
      "Extracting an untrusted archive blindly — entries can contain absolute paths or ../ traversal. List with -t first, extract into an empty directory.",
      "Archiving absolute paths and later extracting over system directories.",
    ],
    safety: "Creating archives is safe. Extracting archives from untrusted sources is not: inspect the listing first and extract as an unprivileged user in a scratch directory.",
    docs: { label: "tar(1) man page", url: "https://man7.org/linux/man-pages/man1/tar.1.html" },
    tags: ["archive", "backup", "compression", "files"],
  },
  {
    id: "awk",
    command: "awk",
    title: "Pull fields out of column-shaped text",
    category: "Linux Fundamentals",
    difficulty: "Intermediate",
    summary:
      "A small pattern-action language built for columnar data: logs, ps output, CSV-ish files. $1, $2… are fields, NF is the field count, and a condition before the braces filters which lines act.",
    syntax: "awk [options] '<pattern> { <action> }' <file>",
    args: [
      ["-F:", "Field separator is a colon (default: runs of whitespace)"],
      ["$3 >= 1000", "Pattern: only act on lines whose third field is at least 1000"],
      ["{print $1, $3}", "Action: print fields 1 and 3, space-separated"],
      ["/etc/passwd", "Input file — username:password:UID:GID:... per line"],
    ],
    example: "awk -F: '$3 >= 1000 {print $1, $3}' /etc/passwd",
    exampleOutput: "learner 1000\ndeploy 1001\nnobody 65534",
    mistakes: [
      "Using double quotes around the program, letting the shell expand $1 before awk runs. Single quotes are essential.",
      "Forgetting that the default separator splits on any whitespace run, which breaks fields containing spaces.",
      "Writing a 40-line awk program when a small script would be clearer and testable.",
    ],
    safety: "Read-only on its input. awk can write files and run commands (system()), so treat other people's awk one-liners like any untrusted code.",
    docs: { label: "GNU Awk manual", url: "https://www.gnu.org/software/gawk/manual/" },
    tags: ["text", "parsing", "logs", "columns"],
  },
  /* ================= Networking ================= */
  {
    id: "ip",
    command: "ip",
    title: "Show interfaces and addresses (the modern ifconfig)",
    category: "Networking",
    difficulty: "Beginner",
    summary:
      "The iproute2 suite manages interfaces, addresses, routes and neighbours. 'ip -brief addr' is the one-glance answer to 'what IPs does this machine have and which interfaces are up?'",
    syntax: "ip [options] <object> [command]",
    args: [
      ["-brief", "One line per interface instead of the full multi-line report"],
      ["addr", "Object: IP addresses (link = interfaces, route = routing table, neigh = ARP/NDP cache)"],
      ["show", "Command: display (the default for addr)"],
    ],
    example: "ip -brief addr show",
    exampleOutput:
      "lo               UNKNOWN        127.0.0.1/8 ::1/128\neth0             UP             192.168.1.42/24 fe80::a00:27ff:fe4e:66a1/64\nwlan0            DOWN",
    mistakes: [
      "Reaching for ifconfig/route/netstat on a modern system — they are deprecated and often not installed; ip and ss replace them.",
      "Confusing the /24 CIDR suffix with part of the address: 192.168.1.42/24 means host .42 inside the 192.168.1.0/24 network.",
      "Running ip link set eth0 down over SSH — you will cut your own connection.",
    ],
    safety: "Show commands are read-only. Change commands (addr add, link set, route add) alter live networking and usually need sudo; on a remote machine a typo can lock you out.",
    docs: { label: "ip(8) man page", url: "https://man7.org/linux/man-pages/man8/ip.8.html" },
    tags: ["interfaces", "ip-address", "routes", "iproute2"],
  },
  {
    id: "ping",
    command: "ping",
    title: "Check reachability and round-trip latency",
    category: "Networking",
    difficulty: "Beginner",
    summary:
      "Sends ICMP echo requests and times the replies. The first test for 'is it reachable at all?' — but remember many hosts and firewalls silently drop ICMP while serving traffic fine.",
    syntax: "ping [options] <host>",
    args: [
      ["-c 4", "Send exactly 4 packets, then summarise (without it, ping runs until Ctrl+C)"],
      ["-W 2", "Wait at most 2 seconds for each reply"],
      ["192.168.1.1", "Target host — an IP avoids DNS as a variable when troubleshooting"],
    ],
    example: "ping -c 4 -W 2 192.168.1.1",
    exampleOutput:
      "PING 192.168.1.1 (192.168.1.1) 56(84) bytes of data.\n64 bytes from 192.168.1.1: icmp_seq=1 ttl=64 time=1.84 ms\n64 bytes from 192.168.1.1: icmp_seq=2 ttl=64 time=1.62 ms\n64 bytes from 192.168.1.1: icmp_seq=3 ttl=64 time=2.05 ms\n64 bytes from 192.168.1.1: icmp_seq=4 ttl=64 time=1.71 ms\n\n--- 192.168.1.1 ping statistics ---\n4 packets transmitted, 4 received, 0% packet loss, time 3005ms\nrtt min/avg/max/mdev = 1.623/1.805/2.051/0.164 ms",
    mistakes: [
      "Concluding a host is down because ping fails — ICMP is commonly filtered; test the actual service port instead.",
      "Pinging a hostname first and blaming the network when DNS is the broken layer. Test IP, then name.",
      "Flood options (-f) against anything you do not own: that is a denial-of-service tool, not diagnostics.",
    ],
    safety: "A few echo requests to your own network or a host you administer is normal diagnostics. High-rate pinging of third parties is abusive and can be treated as an attack.",
    docs: { label: "ping(8) man page", url: "https://man7.org/linux/man-pages/man8/ping.8.html" },
    tags: ["icmp", "latency", "reachability", "troubleshooting"],
  },
  {
    id: "dig",
    command: "dig",
    title: "Query DNS records directly",
    category: "Networking",
    difficulty: "Beginner",
    summary:
      "Asks DNS servers explicit questions and shows the full answer: record type, TTL and value. Essential for verifying records you publish and for separating 'DNS is wrong' from 'the server is down'.",
    syntax: "dig [options] <name> [record-type]",
    args: [
      ["+short", "Terse output: just the answer values, no headers or statistics"],
      ["example.com", "Name to look up"],
      ["MX", "Record type: A, AAAA, MX, TXT, NS, CNAME… (default is A)"],
      ["@1.1.1.1", "Optional: ask this resolver instead of the system default"],
    ],
    example: "dig +short example.com MX",
    exampleOutput: "10 mail.example.com.\n20 backup-mail.example.com.",
    mistakes: [
      "Forgetting the trailing dot is meaningful: mail.example.com. is fully qualified; without the dot it may be interpreted relative to a search domain.",
      "Checking a record you just changed and forgetting TTL caching — query the authoritative server (@ns1…) to see the published value.",
      "Assuming +short hides nothing: it also hides CNAME chains and failure status. Drop it when debugging.",
    ],
    safety: "Ordinary lookups are normal internet traffic. Zone-transfer requests (AXFR) against servers you do not operate are probing, not diagnostics — only test your own zones.",
    docs: { label: "ISC BIND 9 documentation (dig)", url: "https://bind9.readthedocs.io/en/latest/" },
    tags: ["dns", "records", "mx", "txt", "troubleshooting"],
  },
  {
    id: "curl",
    command: "curl",
    title: "Fetch a URL and inspect the HTTP exchange",
    category: "Networking",
    difficulty: "Beginner",
    summary:
      "Transfers data over HTTP(S) and dozens of other protocols from the command line. Headers-only and verbose modes make it the fastest way to see status codes, redirects, TLS and server banners exactly as a client receives them.",
    syntax: "curl [options] <url>",
    args: [
      ["-I", "HEAD request: show response headers only, no body"],
      ["-s", "Silent: hide the progress meter"],
      ["-S", "…but still show errors (combine as -sS)"],
      ["-L", "Follow redirects (not used here, so the 301 itself is visible)"],
      ["https://example.com", "URL to fetch"],
    ],
    example: "curl -sSI https://example.com",
    exampleOutput:
      "HTTP/2 200 \ncontent-type: text/html; charset=UTF-8\ncache-control: max-age=604800\ndate: Sat, 12 Dec 2026 04:00:00 GMT\nserver: ExampleServer",
    mistakes: [
      "Adding -k/--insecure to silence TLS errors instead of fixing the certificate — it disables the protection TLS exists for.",
      "Piping curl output straight into a shell (curl … | sh) without reading it first.",
      "Forgetting quotes around URLs containing & — the shell backgrounds the command at the ampersand.",
    ],
    safety: "Fetching a public URL is normal browsing. Sending crafted requests to systems you do not own or lack permission to test crosses into unauthorised testing; keep experiments to your own servers and lab targets.",
    docs: { label: "curl man page", url: "https://curl.se/docs/manpage.html" },
    tags: ["http", "https", "headers", "api", "tls"],
  },
  {
    id: "traceroute",
    command: "traceroute",
    title: "Trace the path packets take to a host",
    category: "Networking",
    difficulty: "Intermediate",
    summary:
      "Reveals each router hop between you and a destination by sending packets with increasing TTL values. Shows where latency jumps or traffic dies — with the caveat that silent hops are usually just routers deprioritising ICMP.",
    syntax: "traceroute [options] <host>",
    args: [
      ["-n", "Numeric output: do not resolve hop IPs to hostnames (faster, avoids DNS noise)"],
      ["-m 15", "Stop after at most 15 hops"],
      ["-w 2", "Wait 2 seconds per probe before marking it *"],
      ["example.com", "Destination host"],
    ],
    example: "traceroute -n -m 15 -w 2 example.com",
    exampleOutput:
      "traceroute to example.com (93.184.215.14), 15 hops max, 60 byte packets\n 1  192.168.1.1  1.512 ms  1.438 ms  1.601 ms\n 2  10.20.0.1  8.204 ms  8.117 ms  8.310 ms\n 3  203.0.113.1  14.552 ms  14.401 ms  14.688 ms\n 4  * * *\n 5  93.184.215.14  22.104 ms  21.987 ms  22.231 ms",
    mistakes: [
      "Reading * * * as 'the network is broken there' — many routers simply do not answer traceroute probes while forwarding traffic normally.",
      "Trusting hop latency as link latency: a slow reply often means the router answered slowly, not that traffic passes slowly.",
      "Forgetting the return path may differ; traceroute only shows the forward direction.",
    ],
    safety: "A standard diagnostic against hosts you use or administer. Repeated tracing of third-party infrastructure is noisy; keep it purposeful and low-rate.",
    docs: { label: "traceroute(8) man page", url: "https://man7.org/linux/man-pages/man8/traceroute.8.html" },
    tags: ["routing", "hops", "latency", "troubleshooting"],
  },
  {
    id: "nc",
    command: "nc",
    title: "Netcat — test whether a TCP port accepts connections",
    category: "Networking",
    difficulty: "Intermediate",
    summary:
      "The 'TCP/IP Swiss army knife': open raw connections, listen on ports, move data. In its zero-I/O mode it answers one question cleanly — is this port open and accepting?",
    syntax: "nc [options] <host> <port>",
    args: [
      ["-z", "Zero-I/O scan mode: connect and disconnect without sending data"],
      ["-v", "Verbose: report success or failure explicitly"],
      ["-w 3", "Timeout after 3 seconds"],
      ["192.168.1.10 443", "Host and port to test (your own server, in this example)"],
    ],
    example: "nc -zv -w 3 192.168.1.10 443",
    exampleOutput: "Connection to 192.168.1.10 443 port [tcp/https] succeeded!",
    mistakes: [
      "Netcat variants differ (OpenBSD vs traditional): flags like -z and -l behave differently across builds. Check nc -h on the machine you are on.",
      "Treating 'connection succeeded' as 'the service is healthy' — something accepted TCP; it may still return errors at the application layer.",
      "Leaving nc -l listeners running: an forgotten open port is an unauthenticated doorway.",
    ],
    safety: "Testing ports on your own machines and lab is everyday administration. Port-scanning systems you do not own or lack permission to test is unauthorised probing — never scan third parties.",
    docs: { label: "nc(1) man page (OpenBSD)", url: "https://man.openbsd.org/nc.1" },
    tags: ["tcp", "ports", "connectivity", "netcat"],
  },
  {
    id: "ssh",
    command: "ssh",
    title: "Secure shell — log in to a remote machine with a key",
    category: "Networking",
    difficulty: "Beginner",
    summary:
      "Encrypted remote login and command execution. Key-based authentication with an explicit identity file is the baseline for administering any server; the first-connection host-key prompt is a security check, not a formality.",
    syntax: "ssh [options] [user@]host [command]",
    args: [
      ["-i ~/.ssh/id_ed25519", "Identity (private key) file to authenticate with"],
      ["-p 22", "Port to connect to (22 is the default; shown for clarity)"],
      ["learner@192.168.1.10", "Remote user and host — your own lab server here"],
      ["'uptime'", "Optional command to run and exit, instead of an interactive shell"],
    ],
    example: "ssh -i ~/.ssh/id_ed25519 -p 22 learner@192.168.1.10 'uptime'",
    exampleOutput: " 09:24:11 up 14 days,  3:02,  1 user,  load average: 0.08, 0.05, 0.01",
    mistakes: [
      "Blindly typing 'yes' at the host-key prompt — verify the fingerprint out of band, especially after a server rebuild.",
      "Private key permissions too open (not 600): ssh refuses the key, by design.",
      "Disabling StrictHostKeyChecking in scripts to make errors go away — it removes MITM protection permanently.",
    ],
    safety: "Only connect to machines you own or are authorised to administer. Guard private keys like passwords: never share, commit or paste them anywhere.",
    docs: { label: "ssh(1) man page", url: "https://man7.org/linux/man-pages/man1/ssh.1.html" },
    tags: ["remote", "login", "keys", "administration"],
  },
  /* ================= System Administration ================= */
  {
    id: "ps",
    command: "ps",
    title: "List running processes, sorted by memory use",
    category: "System Administration",
    difficulty: "Beginner",
    summary:
      "A snapshot of every process: owner, PID, CPU/memory share and command. Sorted views answer 'what is eating this machine?' in one line — the first question of most performance incidents.",
    syntax: "ps [options]",
    args: [
      ["aux", "BSD-style: all users' processes (a), user-oriented format (u), including those without a terminal (x)"],
      ["--sort=-%mem", "Sort descending by memory percentage (the leading - means descending)"],
      ["| head -6", "Pipe to head: header plus the top five processes"],
    ],
    example: "ps aux --sort=-%mem | head -6",
    exampleOutput:
      "USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\nlearner   2417  3.1  6.4 1823456 512340 ?      Sl   08:41   1:24 /usr/bin/example-app\nroot       812  0.4  2.1  984512 168204 ?        Ssl  07:02   0:31 /usr/sbin/example-daemon\nlearner   2601  0.8  1.3  745120 104512 pts/0    Sl+  09:10   0:12 -bash",
    mistakes: [
      "Killing a PID from a stale ps snapshot — PIDs get reused; re-check immediately before signalling.",
      "Reading %MEM as 'percent of free RAM': it is resident set size as a share of total physical memory.",
      "ps aux | grep name matching its own grep process — use pgrep -a name instead.",
    ],
    safety: "Read-only. Process lists reveal usernames and command lines (sometimes including secrets passed as arguments) — share output carefully.",
    docs: { label: "ps(1) man page", url: "https://man7.org/linux/man-pages/man1/ps.1.html" },
    tags: ["processes", "cpu", "memory", "performance"],
  },
  {
    id: "systemctl",
    command: "systemctl",
    title: "Inspect and control systemd services",
    category: "System Administration",
    difficulty: "Beginner",
    summary:
      "The control surface for services on systemd distributions: status shows whether a unit is running, since when, its main PID and the last log lines — usually enough to triage a failed service before touching anything.",
    syntax: "systemctl <command> [unit]",
    args: [
      ["status", "Show unit state and recent journal lines (start/stop/restart/enable/disable change state)"],
      ["nginx", "Unit name; the .service suffix is implied"],
      ["--no-pager", "Print directly instead of opening a pager — essential in scripts"],
    ],
    example: "systemctl status nginx --no-pager",
    exampleOutput:
      "● nginx.service - A high performance web server\n     Loaded: loaded (/lib/systemd/system/nginx.service; enabled)\n     Active: active (running) since Sat 2026-12-12 07:02:14 +0545; 2h 22min ago\n   Main PID: 812 (nginx)\n      Tasks: 3 (limit: 4612)\n     Memory: 12.4M",
    mistakes: [
      "restart vs reload: reload asks the daemon to re-read config without dropping connections — prefer it when supported.",
      "Editing a unit file and forgetting systemctl daemon-reload before restarting.",
      "enable (start at boot) vs start (run now) are different verbs; production services usually need both.",
    ],
    safety: "status is read-only. start/stop/restart change live services and need sudo — on a production box, know the blast radius before you press enter.",
    docs: { label: "systemctl(1) man page", url: "https://man7.org/linux/man-pages/man1/systemctl.1.html" },
    tags: ["systemd", "services", "daemon", "boot"],
  },
  {
    id: "journalctl",
    command: "journalctl",
    title: "Read the systemd journal for one service, errors first",
    category: "System Administration",
    difficulty: "Intermediate",
    summary:
      "Queries the structured systemd journal. Filtering by unit, time window and priority turns gigabytes of logs into the handful of lines that explain an incident.",
    syntax: "journalctl [options]",
    args: [
      ["-u nginx", "Only entries from the nginx unit"],
      ["--since '1 hour ago'", "Time window start; accepts '2026-12-12 08:00', 'yesterday', etc."],
      ["-p err", "Priority err and above (emerg, alert, crit, err, warning, notice, info, debug)"],
      ["--no-pager", "Print directly; required for piping into grep or a file"],
    ],
    example: "journalctl -u nginx --since '1 hour ago' -p err --no-pager",
    exampleOutput:
      "-- Journal begins at Sat 2026-12-12 07:02:01 +0545, ends at Sat 2026-12-12 09:25:40 +0545. --\nDec 12 09:21:04 atlas nginx[812]: connect() failed (111: Connection refused) while connecting to upstream",
    mistakes: [
      "Forgetting -u and reading the entire journal from boot.",
      "Assuming no output means no errors — the service may log to its own file, or the journal may not be persistent across reboots on your distro.",
      "Using -p err and missing the warning lines that preceded the failure; widen to warning when context matters.",
    ],
    safety: "Read-only for normal users (full journal access is usually restricted to adm/systemd-journal groups). Journal output can contain sensitive data — redact before sharing.",
    docs: { label: "journalctl(1) man page", url: "https://man7.org/linux/man-pages/man1/journalctl.1.html" },
    tags: ["logs", "systemd", "debugging", "services"],
  },
  {
    id: "df",
    command: "df",
    title: "Check free disk space per filesystem",
    category: "System Administration",
    difficulty: "Beginner",
    summary:
      "Reports capacity and usage for each mounted filesystem. 'Disk full' is behind a surprising share of service failures — databases, logs and package managers all stop working at 100%.",
    syntax: "df [options] [path...]",
    args: [
      ["-h", "Human-readable sizes (G, M) instead of 1K blocks"],
      ["-T", "Include filesystem type (ext4, xfs, tmpfs…)"],
      ["/", "Report the filesystem containing this path; omit for all"],
    ],
    example: "df -hT /",
    exampleOutput:
      "Filesystem     Type  Size  Used Avail Use% Mounted on\n/dev/sda2      ext4   58G   41G   15G  74% /",
    mistakes: [
      "Watching Use% but not inodes: df -i shows inode exhaustion, which also reads as 'no space left'.",
      "Deleting a huge log file that a process still holds open — space is not freed until the process closes it (restart or truncate instead).",
      "Checking / when the full filesystem is a separate mount like /var.",
    ],
    safety: "Read-only and safe anywhere.",
    docs: { label: "df(1) man page", url: "https://man7.org/linux/man-pages/man1/df.1.html" },
    tags: ["disk", "storage", "capacity"],
  },
  {
    id: "du",
    command: "du",
    title: "Find what is actually consuming the disk",
    category: "System Administration",
    difficulty: "Beginner",
    summary:
      "Summarises disk usage per directory. One level deep, sorted, it points straight at the log folder, cache or forgotten backup eating the filesystem df just flagged.",
    syntax: "du [options] [path...]",
    args: [
      ["-h", "Human-readable sizes"],
      ["-d 1", "Depth: report totals one directory level below the starting point"],
      ["/var", "Tree to measure"],
      ["| sort -h", "Sort human-readable sizes ascending — biggest lands last"],
    ],
    example: "du -h -d 1 /var 2>/dev/null | sort -h | tail -5",
    exampleOutput: "412M\t/var/cache\n1.8G\t/var/lib\n6.2G\t/var/log\n8.4G\t/var",
    mistakes: [
      "du without -d on a huge tree: thousands of lines, none of them the summary you wanted.",
      "sort without -h ordering 900M above 2G because it compares text, not sizes.",
      "Forgetting 2>/dev/null and mixing permission errors into the report when not running as root.",
    ],
    safety: "Read-only, but walking a huge tree costs I/O. On a busy production disk, measure narrowly and off-peak.",
    docs: { label: "du(1) man page", url: "https://man7.org/linux/man-pages/man1/du.1.html" },
    tags: ["disk", "storage", "cleanup", "logs"],
  },
  {
    id: "free",
    command: "free",
    title: "Read memory and swap usage correctly",
    category: "System Administration",
    difficulty: "Beginner",
    summary:
      "Shows RAM and swap totals. The number that matters is 'available' — memory usable by new workloads without swapping — not 'free', which Linux deliberately keeps small by using spare RAM as cache.",
    syntax: "free [options]",
    args: [
      ["-h", "Human-readable units"],
      ["-m", "Alternatively: plain mebibytes, handy for scripts"],
    ],
    example: "free -h",
    exampleOutput:
      "               total        used        free      shared  buff/cache   available\nMem:           7.6Gi       3.1Gi       412Mi       128Mi       4.1Gi       4.2Gi\nSwap:          2.0Gi          0B       2.0Gi",
    mistakes: [
      "Panicking at low 'free' — buff/cache is reclaimable; judge pressure by 'available' and swap activity.",
      "Treating swap usage alone as an emergency: some pages sit in swap harmlessly. Constant swapping in/out is the real problem.",
    ],
    safety: "Read-only and safe anywhere.",
    docs: { label: "free(1) man page", url: "https://man7.org/linux/man-pages/man1/free.1.html" },
    tags: ["memory", "ram", "swap", "performance"],
  },
  {
    id: "id",
    command: "id",
    title: "Who am I, and what groups am I in?",
    category: "System Administration",
    difficulty: "Beginner",
    summary:
      "Prints your numeric user ID, primary group and supplementary groups. Half of all 'permission denied' mysteries end here: the process simply is not in the group the file requires.",
    syntax: "id [options] [user]",
    args: [
      ["(no arguments)", "Report the current user; name another user to inspect theirs"],
      ["-nG", "Names only, groups only — a clean list for scripts"],
    ],
    example: "id && id -nG",
    exampleOutput:
      "uid=1000(learner) gid=1000(learner) groups=1000(learner),27(sudo),100(users)\nlearner sudo users",
    mistakes: [
      "Adding yourself to a group and expecting it to apply instantly — group membership is picked up at login; open a new session.",
      "Confusing uid 0 (root, all-powerful) with 'the first user': on most distros the first human is uid 1000.",
    ],
    safety: "Read-only. Knowing exactly which privileges your shell holds is a safety habit — especially before running sudo.",
    docs: { label: "id(1) man page", url: "https://man7.org/linux/man-pages/man1/id.1.html" },
    tags: ["users", "groups", "permissions", "identity"],
  },
  {
    id: "lsblk",
    command: "lsblk",
    title: "Map disks, partitions and mount points",
    category: "System Administration",
    difficulty: "Intermediate",
    summary:
      "Lists block devices as a tree: disks, their partitions, sizes and where each is mounted. The safe first step before any disk operation — confirm you are looking at the device you think you are.",
    syntax: "lsblk [options] [device...]",
    args: [
      ["-f", "Filesystem info: type, label, UUID and mount point"],
      ["-o NAME,SIZE,TYPE,MOUNTPOINT", "Choose exactly these columns"],
    ],
    example: "lsblk -o NAME,SIZE,TYPE,MOUNTPOINT",
    exampleOutput:
      "NAME   SIZE TYPE MOUNTPOINT\nsda     64G disk \n├─sda1   1G part /boot/efi\n└─sda2  63G part /\nsdb    128G disk \n└─sdb1 128G part /mnt/backup",
    mistakes: [
      "Assuming /dev/sda is always the same physical disk across reboots — use UUIDs (lsblk -f) in fstab and scripts.",
      "Formatting or partitioning before verifying the device name against lsblk output. This mistake is unrecoverable.",
    ],
    safety: "lsblk itself is read-only. It exists in this list because the commands that follow it (mkfs, dd, fdisk) destroy data — verify the target device twice.",
    docs: { label: "lsblk(8) man page", url: "https://man7.org/linux/man-pages/man8/lsblk.8.html" },
    tags: ["disk", "partitions", "mounts", "storage"],
  },
  /* ================= Network Diagnostics ================= */
  {
    id: "ss",
    command: "ss",
    title: "See every listening socket and its process",
    category: "Network Diagnostics",
    difficulty: "Intermediate",
    summary:
      "Socket statistics from the kernel — the modern netstat. 'What is listening on this machine, and which process owns it?' is both a debugging staple and a basic security audit.",
    syntax: "ss [options]",
    args: [
      ["-t", "TCP sockets (-u for UDP, -x for Unix sockets)"],
      ["-l", "Listening sockets only (omit to see established connections too)"],
      ["-n", "Numeric ports and addresses — no DNS/service-name lookups"],
      ["-p", "Show the owning process (needs sudo to see other users' processes)"],
    ],
    example: "sudo ss -tlnp",
    exampleOutput:
      "State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process\nLISTEN 0      128          0.0.0.0:22        0.0.0.0:*     users:((\"sshd\",pid=901,fd=3))\nLISTEN 0      511          0.0.0.0:80        0.0.0.0:*     users:((\"nginx\",pid=812,fd=6))\nLISTEN 0      128        127.0.0.1:5432      0.0.0.0:*     users:((\"postgres\",pid=1044,fd=7))",
    mistakes: [
      "Missing the bind address: 127.0.0.1:5432 is local-only (good for a database), 0.0.0.0:5432 is exposed to every interface.",
      "Running without sudo, seeing no process names, and concluding the ports are ownerless.",
      "Forgetting -n and waiting on reverse DNS for every socket.",
    ],
    safety: "Read-only on your own machine — and a genuinely useful audit: any listener you cannot explain deserves investigation.",
    docs: { label: "ss(8) man page", url: "https://man7.org/linux/man-pages/man8/ss.8.html" },
    tags: ["ports", "sockets", "listening", "audit"],
  },
  {
    id: "tcpdump",
    command: "tcpdump",
    title: "Capture packets with a tight filter",
    category: "Network Diagnostics",
    difficulty: "Advanced",
    summary:
      "Command-line packet capture using Berkeley Packet Filter expressions. A narrow filter and a packet count keep captures small and relevant — the difference between evidence and a multi-gigabyte haystack.",
    syntax: "tcpdump [options] [filter expression]",
    args: [
      ["-i eth0", "Interface to capture on (any = all interfaces)"],
      ["-nn", "No name or port resolution — raw IPs and numbers"],
      ["-c 5", "Stop after 5 packets"],
      ["'tcp port 443'", "BPF filter: only TCP traffic to/from port 443 (quoted for the shell)"],
    ],
    example: "sudo tcpdump -i eth0 -nn -c 5 'tcp port 443'",
    exampleOutput:
      "tcpdump: verbose output suppressed, use -v[v]... for full protocol decode\nlistening on eth0, link-type EN10MB (Ethernet), snapshot length 262144 bytes\n09:31:02.114 IP 192.168.1.42.51522 > 93.184.215.14.443: Flags [S], seq 3811445021, length 0\n09:31:02.138 IP 93.184.215.14.443 > 192.168.1.42.51522: Flags [S.], seq 2948172033, ack 3811445022, length 0\n09:31:02.139 IP 192.168.1.42.51522 > 93.184.215.14.443: Flags [.], ack 1, length 0",
    mistakes: [
      "Capturing without a filter on a busy interface and filling the disk — always filter, always cap with -c or -W rotation.",
      "Capturing over your own SSH session unfiltered: the capture traffic generates more capture traffic.",
      "Expecting readable payloads from TLS — you will see handshakes and encrypted records, which is TLS working as intended.",
    ],
    safety: "Packet capture sees other people's traffic on shared networks. Capture only on networks you own or are authorised to monitor, filter narrowly, and treat capture files as sensitive data.",
    docs: { label: "tcpdump man page", url: "https://www.tcpdump.org/manpages/tcpdump.1.html" },
    tags: ["packets", "capture", "bpf", "wireshark"],
  },
  {
    id: "tshark",
    command: "tshark",
    title: "Analyse a capture file with display filters",
    category: "Network Diagnostics",
    difficulty: "Advanced",
    summary:
      "Wireshark's terminal sibling: full protocol dissection without the GUI. Display filters and field extraction turn a .pcap into answerable questions — which hosts, which requests, which errors.",
    syntax: "tshark [options] -r <capture-file>",
    args: [
      ["-r capture.pcap", "Read packets from this capture file instead of a live interface"],
      ["-Y 'http.request'", "Display filter: only HTTP request packets"],
      ["-T fields", "Output selected fields, one packet per line"],
      ["-e http.host -e http.request.uri", "Fields to print: Host header and request URI"],
    ],
    example: "tshark -r capture.pcap -Y 'http.request' -T fields -e http.host -e http.request.uri",
    exampleOutput: "example.com\t/index.html\nexample.com\t/assets/app.css\napi.example.com\t/v1/status",
    mistakes: [
      "Confusing capture filters (-f, BPF syntax) with display filters (-Y, Wireshark syntax) — they are different languages.",
      "Analysing captures from untrusted sources with an outdated tshark: dissectors parse hostile input, so keep it patched.",
      "Forgetting fields are tab-separated by default when piping into other tools.",
    ],
    safety: "Offline analysis of your own captures is safe and encouraged. Capture files may contain credentials and personal data — store and share them accordingly.",
    docs: { label: "tshark man page", url: "https://www.wireshark.org/docs/man-pages/tshark.html" },
    tags: ["packets", "pcap", "wireshark", "http"],
  },
  {
    id: "mtr",
    command: "mtr",
    title: "Combine ping and traceroute to find lossy hops",
    category: "Network Diagnostics",
    difficulty: "Intermediate",
    summary:
      "Continuously probes every hop on a path, accumulating loss and latency statistics per hop. Where traceroute gives one snapshot, mtr shows whether loss at a hop is real or a router simply deprioritising replies.",
    syntax: "mtr [options] <host>",
    args: [
      ["--report", "Run a fixed number of cycles and print a report (no interactive UI)"],
      ["-c 20", "Send 20 probes per hop"],
      ["-n", "Numeric hop addresses, no DNS lookups"],
      ["example.com", "Destination host"],
    ],
    example: "mtr --report -c 20 -n example.com",
    exampleOutput:
      "Start: 2026-12-12T09:35:01+0545\nHOST: atlas              Loss%   Snt   Last   Avg  Best  Wrst StDev\n  1.|-- 192.168.1.1       0.0%    20    1.6   1.8   1.4   2.6   0.3\n  2.|-- 10.20.0.1         0.0%    20    8.1   8.4   7.9   9.8   0.5\n  3.|-- 203.0.113.1       5.0%    20   14.4  14.9  13.8  17.2   0.8\n  4.|-- 93.184.215.14     0.0%    20   22.0  22.3  21.7  24.1   0.6",
    mistakes: [
      "Blaming a middle hop for loss that does not continue to the final hop — that hop is just slow to answer ICMP; forwarded traffic is fine.",
      "Running too few cycles: 20 probes is a minimum for meaningful loss percentages.",
      "Comparing mtr latency to application latency — different protocols, different treatment by routers.",
    ],
    safety: "Standard diagnostics toward hosts you use or administer. Continuous probing of third parties is noise; use report mode with modest counts.",
    docs: { label: "mtr(8) man page", url: "https://man7.org/linux/man-pages/man8/mtr.8.html" },
    tags: ["latency", "loss", "routing", "hops"],
  },
  {
    id: "ethtool",
    command: "ethtool",
    title: "Check link speed, duplex and negotiation",
    category: "Network Diagnostics",
    difficulty: "Intermediate",
    summary:
      "Queries and configures Ethernet device settings. When a 'gigabit' link crawls, ethtool tells you whether it actually negotiated 1000Mb/s full duplex — or silently fell back to 100Mb/s half.",
    syntax: "ethtool <interface>",
    args: [
      ["eth0", "Interface to inspect (statistics: ethtool -S eth0)"],
    ],
    example: "sudo ethtool eth0",
    exampleOutput:
      "Settings for eth0:\n\tSupported link modes:   10baseT/Half 10baseT/Full\n\t                        100baseT/Half 100baseT/Full\n\t                        1000baseT/Full\n\tSpeed: 1000Mb/s\n\tDuplex: Full\n\tAuto-negotiation: on\n\tLink detected: yes",
    mistakes: [
      "Forcing speed/duplex on one end only — a mismatch with the switch port creates errors that look like random slowness.",
      "Checking ethtool on Wi-Fi interfaces; it is an Ethernet tool (use iw for wireless).",
      "Reading 'Link detected: yes' as 'network works' — it only proves the cable layer.",
    ],
    safety: "Querying is read-only. Changing settings (ethtool -s) can drop the link instantly — never experiment on a remote machine's only interface.",
    docs: { label: "ethtool(8) man page", url: "https://man7.org/linux/man-pages/man8/ethtool.8.html" },
    tags: ["ethernet", "link", "speed", "duplex"],
  },
  {
    id: "iperf3",
    command: "iperf3",
    title: "Measure real throughput between two machines",
    category: "Network Diagnostics",
    difficulty: "Intermediate",
    summary:
      "Generates controlled TCP/UDP traffic between a server you run and a client, reporting achieved bandwidth, retransmits and jitter. The honest answer to 'how fast is this link, really?'",
    syntax: "iperf3 -s  |  iperf3 -c <server> [options]",
    args: [
      ["-c 192.168.1.10", "Client mode: connect to the iperf3 server at this address (start it there with iperf3 -s)"],
      ["-t 10", "Run the test for 10 seconds"],
      ["-R", "Reverse: server sends, client receives (tests the download direction)"],
    ],
    example: "iperf3 -c 192.168.1.10 -t 10",
    exampleOutput:
      "Connecting to host 192.168.1.10, port 5201\n[  5] local 192.168.1.42 port 51530 connected to 192.168.1.10 port 5201\n[ ID] Interval           Transfer     Bitrate         Retr  Cwnd\n[  5]   0.00-10.00  sec  1.09 GBytes   936 Mbits/sec  12    1.42 MBytes\n[  5]   0.00-10.04  sec  1.09 GBytes   934 Mbits/sec                  receiver",
    mistakes: [
      "Testing against public iperf servers without checking their terms — run both ends yourself whenever possible.",
      "Reading one direction only: upload and download paths often differ (-R tests the reverse).",
      "Blaming the network for CPU-bound results on small devices; watch CPU during the test.",
    ],
    safety: "Only run throughput tests against servers you operate or that explicitly offer the service. Saturating someone else's link is a denial of service, not a benchmark.",
    docs: { label: "iperf3 documentation", url: "https://iperf.fr/iperf-doc.php" },
    tags: ["bandwidth", "throughput", "speed", "tcp"],
  },
  {
    id: "openssl-s-client",
    command: "openssl s_client",
    title: "Inspect a TLS certificate and handshake",
    category: "Network Diagnostics",
    difficulty: "Advanced",
    summary:
      "Opens a TLS connection manually and prints the certificate chain, protocol version and cipher actually negotiated. The ground truth when a browser says 'not secure' or an API client rejects a certificate.",
    syntax: "openssl s_client -connect <host>:<port> [options]",
    args: [
      ["-connect example.com:443", "Host and port to open the TLS connection to"],
      ["-servername example.com", "SNI hostname to present — required on shared hosting to get the right certificate"],
      ["-brief", "Summarise protocol, cipher and verification instead of dumping the full chain"],
      ["</dev/null", "Close stdin so the command exits after the handshake instead of waiting for input"],
    ],
    example: "openssl s_client -connect example.com:443 -servername example.com -brief </dev/null",
    exampleOutput:
      "CONNECTION ESTABLISHED\nProtocol version: TLSv1.3\nCiphersuite: TLS_AES_256_GCM_SHA384\nPeer certificate: CN = example.com\nHash used: SHA256\nSignature type: RSA-PSS\nVerification: OK",
    mistakes: [
      "Omitting -servername and inspecting the default certificate of a shared host, then debugging the wrong cert.",
      "Reading 'Verification: OK' as the whole story — also check expiry dates and that the name matches the hostname you intended.",
      "Using s_client output in scripts without -brief; the full output format is meant for humans.",
    ],
    safety: "Connecting to a public TLS port is what every browser does. Do not use s_client to probe services you have no business connecting to, and never paste private keys into openssl commands on shared machines.",
    docs: { label: "openssl-s_client man page", url: "https://docs.openssl.org/3.0/man1/openssl-s_client/" },
    tags: ["tls", "certificate", "https", "encryption"],
  },
  /* ================= Defensive Security ================= */
  {
    id: "ufw",
    command: "ufw",
    title: "Check the host firewall before you change it",
    category: "Defensive Security",
    difficulty: "Beginner",
    summary:
      "Uncomplicated Firewall: a friendly front-end to netfilter on Ubuntu/Debian. Status first, rules second — and always allow SSH before enabling a default-deny policy on a remote machine.",
    syntax: "ufw <command> [rule]",
    args: [
      ["status", "Show whether ufw is active and list current rules (verbose adds defaults and logging)"],
      ["numbered", "Number the rules so you can delete by number: ufw delete 3"],
    ],
    example: "sudo ufw status numbered",
    exampleOutput:
      "Status: active\n\n     To                         Action      From\n     --                         ------      ----\n[ 1] 22/tcp                     ALLOW IN    Anywhere\n[ 2] 80/tcp                     ALLOW IN    Anywhere\n[ 3] 443/tcp                    ALLOW IN    Anywhere",
    mistakes: [
      "Enabling ufw over SSH before allowing port 22 — the classic self-lockout. Allow SSH first, then enable.",
      "Opening a port in ufw while a cloud security group still blocks it (or vice versa): both layers must agree.",
      "Rule order matters: the first match wins, so a broad allow above a specific deny silently defeats the deny.",
    ],
    safety: "status is read-only. Rule changes alter your exposure immediately — work on machines you administer, keep a second session open, and know how to revert.",
    docs: { label: "Ubuntu UFW documentation", url: "https://help.ubuntu.com/community/UFW" },
    tags: ["firewall", "ports", "hardening", "ubuntu"],
  },
  {
    id: "fail2ban-client",
    command: "fail2ban-client",
    title: "See who fail2ban has banned — and unban mistakes",
    category: "Defensive Security",
    difficulty: "Intermediate",
    summary:
      "Controls the fail2ban daemon, which watches logs and temporarily bans IPs that fail authentication repeatedly. Status per jail shows current bans; unban is how you rescue a colleague (or yourself) who fat-fingered a password.",
    syntax: "fail2ban-client status [jail]",
    args: [
      ["status", "Overall status; add a jail name for detail"],
      ["sshd", "The SSH jail: failed attempts, banned IPs, ban counts"],
    ],
    example: "sudo fail2ban-client status sshd",
    exampleOutput:
      "Status for the jail: sshd\n|- Filter\n|  |- Currently failed: 3\n|  |- Total failed:     128\n|  `- File list:        /var/log/auth.log\n`- Actions\n   |- Currently banned: 2\n   |- Total banned:     41\n   `- Banned IP list:   192.0.2.44 198.51.100.7",
    mistakes: [
      "Banning your own office IP with no whitelist — add trusted addresses to ignoreip in jail.local before you need it.",
      "Treating fail2ban as a substitute for key-only SSH and strong passwords; it slows guessing, it does not stop it.",
      "Editing jail.conf instead of jail.local — package updates overwrite jail.conf.",
    ],
    safety: "status is read-only. Unbanning (fail2ban-client set sshd unbanip <ip>) should only follow verifying the address really is legitimate.",
    docs: { label: "fail2ban manual", url: "https://www.fail2ban.org/wiki/index.php/MANUAL_0_8" },
    tags: ["ssh", "brute-force", "banning", "hardening"],
  },
  {
    id: "sha256sum",
    command: "sha256sum",
    title: "Verify a download against its published checksum",
    category: "Defensive Security",
    difficulty: "Beginner",
    summary:
      "Computes a SHA-256 fingerprint of a file. Comparing it with the checksum the publisher provides proves the file arrived unmodified — provided the checksum itself came over a trusted channel.",
    syntax: "sha256sum [options] <file...>",
    args: [
      ["-c SHA256SUMS", "Check mode: read expected hashes from this file and verify each listed file"],
      ["--ignore-missing", "Do not fail for files listed in the sums file that you did not download"],
    ],
    example: "sha256sum -c SHA256SUMS --ignore-missing",
    exampleOutput: "example-tool-1.4.2.tar.gz: OK",
    mistakes: [
      "Verifying against a checksum downloaded from the same compromised page as the file — a match then proves nothing. Prefer signed checksums or a separate trusted source.",
      "Using MD5/SHA-1 for integrity where collisions matter; SHA-256 is the baseline.",
      "Checking the hash of the wrong file version and 'fixing' it by ignoring the mismatch.",
    ],
    safety: "Read-only and safe. Make verification a reflex before installing anything fetched outside your package manager.",
    docs: { label: "sha256sum(1) man page", url: "https://man7.org/linux/man-pages/man1/sha256sum.1.html" },
    tags: ["hash", "integrity", "downloads", "verification"],
  },
  {
    id: "gpg-verify",
    command: "gpg",
    title: "Verify a detached signature on a release",
    category: "Defensive Security",
    difficulty: "Intermediate",
    summary:
      "GNU Privacy Guard checks cryptographic signatures. A good signature from a key you have verified belongs to the project proves both integrity and origin — stronger than a bare checksum.",
    syntax: "gpg --verify <signature-file> [signed-file]",
    args: [
      ["--verify", "Check a signature instead of creating one"],
      ["release.tar.gz.asc", "Detached signature file published alongside the release"],
      ["release.tar.gz", "The file that was signed"],
    ],
    example: "gpg --verify release.tar.gz.asc release.tar.gz",
    exampleOutput:
      "gpg: Signature made Sat 12 Dec 2026 08:15:00 +0545\ngpg:                using RSA key 0123456789ABCDEF0123456789ABCDEF01234567\ngpg: Good signature from \"Example Project Releases <releases@example.org>\" [unknown]",
    mistakes: [
      "Reading 'Good signature' and stopping: [unknown] means you have not verified that key belongs to the project. Compare the fingerprint with the project's official listing.",
      "Importing keys from random keyserver search results without fingerprint verification.",
      "Verifying the signature but then installing a different file than the one you verified.",
    ],
    safety: "Verification is read-only. Never share your private key or passphrase; gpg operations on your own keyring deserve the same care as SSH keys.",
    docs: { label: "GnuPG documentation", url: "https://gnupg.org/documentation/" },
    tags: ["signature", "pgp", "integrity", "releases"],
  },
  {
    id: "lynis",
    command: "lynis",
    title: "Audit a Linux host and get a hardening score",
    category: "Defensive Security",
    difficulty: "Beginner",
    summary:
      "Runs hundreds of local checks — configuration, permissions, kernel settings, installed packages — and ends with a hardening index plus concrete suggestions. The fastest structured answer to 'how exposed is this server?'",
    syntax: "lynis audit system [options]",
    args: [
      ["audit system", "Full local system audit (the standard mode)"],
      ["--quick", "Skip interactive pauses; suited to scripts and repeat runs"],
    ],
    example: "sudo lynis audit system --quick",
    exampleOutput:
      "[+] System Tools\n------------------------------------\n  - Checking default umask values... [ OK ]\n  - Checking sudoers file permissions... [ OK ]\n\n  Hardening index : 68 [#############       ]\n  Tests performed : 212\n  Plugins enabled : 0\n\n  Suggestions (12):\n  * Consider hardening SSH configuration [SSH-7408]\n  * Enable a firewall [FIRE-4512]",
    mistakes: [
      "Chasing the score instead of the findings — a suggestion that does not fit your threat model is fine to skip, consciously.",
      "Running it once and never again; the value is tracking the index as you harden.",
      "Applying every suggestion blindly on a production host without testing — some change service behaviour.",
    ],
    safety: "An audit reads configuration; it does not attack anything. Run it on machines you administer, and treat the report as a map of your weaknesses — do not publish it.",
    docs: { label: "Lynis (CISOfy)", url: "https://cisofy.com/lynis/" },
    tags: ["audit", "hardening", "compliance", "linux"],
  },
  {
    id: "clamscan",
    command: "clamscan",
    title: "Scan files for known malware with ClamAV",
    category: "Defensive Security",
    difficulty: "Intermediate",
    summary:
      "ClamAV's command-line scanner checks files against signature databases. Useful for scanning uploads, mail spools and suspicious downloads on Linux — with the honest caveat that signature AV catches known malware, not everything.",
    syntax: "clamscan [options] <path...>",
    args: [
      ["-r", "Recurse into directories"],
      ["--infected", "Only report infected files (quiet about the clean majority)"],
      ["--bell", "Sound a terminal bell when something is found"],
      ["/srv/uploads", "Directory to scan — your own upload store in this example"],
    ],
    example: "clamscan -r --infected /srv/uploads",
    exampleOutput:
      "/srv/uploads/invoice.pdf.exe: Win.Trojan.Example-1234567 FOUND\n\n----------- SCAN SUMMARY -----------\nKnown viruses: 8690000\nScanned directories: 14\nScanned files: 312\nInfected files: 1",
    mistakes: [
      "Scanning with stale signatures — run freshclam (or check the daemon) so the database is current.",
      "Adding --remove or --move on first use: quarantine decisions deserve a human look at false positives first.",
      "Treating a clean scan as proof of safety; it is one layer, not a verdict.",
    ],
    safety: "Scanning reads files without executing them. Handle anything flagged as hostile: do not open it 'to check', and keep samples isolated if you must retain them.",
    docs: { label: "ClamAV scanning documentation", url: "https://docs.clamav.net/manual/Usage/Scanning.html" },
    tags: ["malware", "antivirus", "uploads", "scanning"],
  },
  {
    id: "last",
    command: "last",
    title: "Review recent logins — spot the one that was not you",
    category: "Defensive Security",
    difficulty: "Beginner",
    summary:
      "Reads the wtmp database of login/logout records. A quick scan of who logged in, from where, and when is a basic intrusion check on any multi-user or internet-facing machine.",
    syntax: "last [options] [user...]",
    args: [
      ["-n 5", "Show the five most recent entries"],
      ["-i", "Show IP addresses numerically instead of hostnames"],
      ["-F", "Full timestamps including seconds"],
    ],
    example: "last -n 5 -iF",
    exampleOutput:
      "learner  pts/0        192.168.1.20     Sat Dec 12 09:02:11 2026   still logged in\ndeploy   pts/1        192.168.1.20     Fri Dec 11 17:44:03 2026 - Fri Dec 11 18:01:52 2026  (00:17)\nlearner  pts/0        192.168.1.20     Fri Dec 11 09:15:40 2026 - Fri Dec 11 16:58:02 2026  (07:42)",
    mistakes: [
      "Trusting last as tamper-proof evidence — an attacker with root can edit wtmp. It is a smoke alarm, not a court record.",
      "Forgetting failed attempts live elsewhere: lastb (root) reads btmp, and auth.log/journal hold the detail.",
      "Panicking at unfamiliar entries before checking whether they are your own VPN, jump host or automation account.",
    ],
    safety: "Read-only. Login history is personal data about your users — review it for security, share it sparingly.",
    docs: { label: "last(1) man page", url: "https://man7.org/linux/man-pages/man1/last.1.html" },
    tags: ["logins", "audit", "intrusion", "ssh"],
  },
  /* ================= Security Analysis ================= */
  {
    id: "file",
    command: "file",
    title: "Identify what a file really is, regardless of its name",
    category: "Security Analysis",
    difficulty: "Beginner",
    summary:
      "Inspects magic bytes and structure to report a file's true type. Extensions lie — invoice.pdf that is actually a Windows executable is a classic — file tells you what you are holding before you open it.",
    syntax: "file [options] <file...>",
    args: [
      ["-b", "Brief: omit the filename prefix, handy in scripts"],
      ["suspicious-download", "File to identify; several files can be listed"],
    ],
    example: "file suspicious-download invoice.pdf",
    exampleOutput:
      "suspicious-download: PE32+ executable (console) x86-64, for MS Windows\ninvoice.pdf: PDF document, version 1.7, 3 pages",
    mistakes: [
      "Trusting the extension or the icon over the magic bytes.",
      "Assuming 'ASCII text' means safe — scripts are text too; read before running.",
      "Forgetting archives: file reports 'Zip archive data' for .docx/.jar/.apk, which are all zip containers.",
    ],
    safety: "Read-only inspection that never executes the file — exactly why it is step one with anything untrusted. Analyse suspicious files in a VM or sandbox, not your daily machine.",
    docs: { label: "file(1) man page", url: "https://man7.org/linux/man-pages/man1/file.1.html" },
    tags: ["forensics", "malware", "triage", "types"],
  },
  {
    id: "strings",
    command: "strings",
    title: "Extract readable text from a binary",
    category: "Security Analysis",
    difficulty: "Intermediate",
    summary:
      "Pulls printable character sequences out of binary files: URLs, file paths, error messages, sometimes embedded config. A first-look triage technique for unknown binaries and firmware images.",
    syntax: "strings [options] <file>",
    args: [
      ["-n 8", "Minimum string length 8 (default 4) — cuts noise dramatically"],
      ["-a", "Scan the whole file, not just initialised data sections"],
      ["sample.bin", "Binary to inspect — in a lab/VM, never executed"],
    ],
    example: "strings -n 8 -a sample.bin | grep -iE 'https?://|\\.onion|password' | head",
    exampleOutput: "https://cdn.example.invalid/payload/stage2\nC:\\Users\\Public\\update.exe",
    mistakes: [
      "Treating absence of strings as absence of behaviour — packed or encrypted binaries hide their text deliberately.",
      "Running the sample 'to see what it does' on your real system. Strings is the safe alternative; detonation belongs in an isolated sandbox.",
      "Forgetting UTF-16 strings in Windows binaries: strings -e l finds little-endian wide strings.",
    ],
    safety: "Pure read-only analysis. Keep suspicious samples isolated, never execute them outside a disposable sandbox, and do not upload personal files to public analysis services without thinking about what is inside.",
    docs: { label: "strings(1) man page", url: "https://man7.org/linux/man-pages/man1/strings.1.html" },
    tags: ["forensics", "malware", "binary", "triage"],
  },
  {
    id: "xxd",
    command: "xxd",
    title: "Hex-dump a file and read its magic bytes",
    category: "Security Analysis",
    difficulty: "Intermediate",
    summary:
      "Shows raw bytes in hex beside their ASCII rendering. The first bytes identify formats (PNG is 89 50 4E 47, ZIP is 50 4B 03 04, ELF is 7F 45 4C 46) and reveal embedded text or structure a text editor would hide.",
    syntax: "xxd [options] <file>",
    args: [
      ["-l 64", "Stop after 64 bytes — enough for headers and magic"],
      ["-g 1", "Group bytes singly instead of pairs (optional readability tweak)"],
      ["mystery.bin", "File to dump"],
    ],
    example: "xxd -l 64 mystery.bin",
    exampleOutput:
      "00000000: 8950 4e47 0d0a 1a0a 0000 000d 4948 4452  .PNG........IHDR\n00000010: 0000 0400 0000 0300 0806 0000 00c8 7c2e  ..............|.\n00000020: 7d00 0000 0970 4859 7300 000e c300 000e  }....pHYs.......",
    mistakes: [
      "xxd -r (reverse) rebuilds a binary from a hex dump — powerful, and destructive if you overwrite the original. Write to a new file.",
      "Reading hex dumps of huge files without -l or a pager; start at the header, then target offsets with -s.",
    ],
    safety: "Read-only as shown. As with strings, inspect untrusted files without executing them, ideally in a VM.",
    docs: { label: "xxd(1) man page", url: "https://man7.org/linux/man-pages/man1/xxd.1.html" },
    tags: ["hex", "forensics", "binary", "magic-bytes"],
  },
  {
    id: "base64",
    command: "base64",
    title: "Decode (and recognise) Base64 data",
    category: "Security Analysis",
    difficulty: "Beginner",
    summary:
      "Base64 turns binary into printable text and appears everywhere: email attachments, tokens, configs, obfuscated payloads. Decoding is trivial — remembering that encoding is not encryption is the security lesson.",
    syntax: "base64 [options] [file]",
    args: [
      ["-d", "Decode (omit to encode)"],
      ["<<< 'aGVsbG8gd29ybGQ='", "Shell here-string: feed the literal text as stdin"],
    ],
    example: "base64 -d <<< 'aGVsbG8gd29ybGQ='",
    exampleOutput: "hello world",
    mistakes: [
      "Treating Base64 as protection for secrets — anyone can decode it; it is a transport encoding.",
      "Decoding a payload and then running it. Decode to inspect, in a sandbox, never to execute.",
      "Missing URL-safe variants (- and _ instead of + and /) in tokens; standard base64 may need translation first.",
    ],
    safety: "Decoding text is safe. What you decode may not be: treat decoded scripts/binaries as untrusted code and analyse, never execute, outside a sandbox.",
    docs: { label: "base64(1) man page", url: "https://man7.org/linux/man-pages/man1/base64.1.html" },
    tags: ["encoding", "decoding", "tokens", "obfuscation"],
  },
  {
    id: "jq",
    command: "jq",
    title: "Query and reshape JSON from APIs and logs",
    category: "Security Analysis",
    difficulty: "Intermediate",
    summary:
      "A filter language for JSON: select fields, iterate arrays, filter by value. When an API response, cloud audit log or scanner export lands as JSON, jq is how you ask it questions.",
    syntax: "jq [options] '<filter>' [file...]",
    args: [
      ["-r", "Raw output: strings without JSON quotes — right for piping into other tools"],
      ["'.items[] | select(.severity == \"high\") | .title'", "Filter: iterate items, keep high severity, print titles"],
      ["findings.json", "Input file (or pipe JSON in from curl)"],
    ],
    example: "jq -r '.items[] | select(.severity == \"high\") | .title' findings.json",
    exampleOutput: "Exposed admin panel\nOutdated TLS configuration",
    mistakes: [
      "Double-quoting the filter and letting the shell eat the $variables and quotes — single-quote filters.",
      "Forgetting -r and feeding quoted strings into the next command.",
      "Writing jq filters against guessed structure; run jq . file | head first to see the actual shape.",
    ],
    safety: "Read-only transformation. JSON exports often contain tokens and personal data — mind where filtered output gets pasted.",
    docs: { label: "jq manual", url: "https://jqlang.org/manual/" },
    tags: ["json", "api", "logs", "parsing"],
  },
  {
    id: "whois",
    command: "whois",
    title: "Look up domain registration and network ownership",
    category: "Security Analysis",
    difficulty: "Beginner",
    summary:
      "Queries registration databases for domains and IP blocks: registrar, creation date, name servers, owning organisation. A staple of phishing triage — a 'bank' domain registered yesterday tells its own story.",
    syntax: "whois <domain-or-ip>",
    args: [
      ["example.com", "Domain or IP address to look up"],
    ],
    example: "whois example.com",
    exampleOutput:
      "Domain Name: EXAMPLE.COM\nRegistry Domain ID: 2336799_DOMAIN_COM-VRSN\nRegistrar WHOIS Server: whois.iana.org\nUpdated Date: 2024-08-14T07:01:38Z\nCreation Date: 1995-08-14T04:00:00Z\nRegistry Expiry Date: 2026-08-13T04:00:00Z\nName Server: A.IANA-SERVERS.NET\nName Server: B.IANA-SERVERS.NET",
    mistakes: [
      "Expecting registrant personal data — privacy protection and GDPR mean most records are redacted; dates and registrar are the reliable signals.",
      "Judging legitimacy by age alone: old domains get compromised and resold too. Combine with DNS, TLS and content checks.",
      "Hammering whois servers in a loop — they rate-limit and ban aggressive clients.",
    ],
    safety: "Public registration data, queried at human pace, is normal research. Do not use it to harass registrants; report abuse through registrar channels.",
    docs: { label: "whois(1) man page", url: "https://man7.org/linux/man-pages/man1/whois.1.html" },
    tags: ["osint", "domains", "phishing", "registration"],
  },
  {
    id: "nmap-service-scan",
    command: "nmap",
    title: "Service/version scan of your own host",
    category: "Security Analysis",
    difficulty: "Intermediate",
    summary:
      "Nmap probes ports and fingerprints the services answering, including version banners. Against your own machines it answers the defender's question: what exactly are we exposing, and is any of it outdated?",
    syntax: "nmap [options] <target>",
    args: [
      ["-sV", "Version detection: probe open ports to identify service and version"],
      ["-p 22,80,443", "Only these ports (default is the 1000 most common)"],
      ["--open", "Only show ports that are open"],
      ["192.168.1.10", "Target — your own lab host in this example"],
    ],
    example: "nmap -sV -p 22,80,443 --open 192.168.1.10",
    exampleOutput:
      "Starting Nmap 7.94 ( https://nmap.org )\nNmap scan report for 192.168.1.10\nHost is up (0.0018s latency).\n\nPORT    STATE SERVICE VERSION\n22/tcp  open  ssh     OpenSSH 9.2p1 Debian 2+deb12u3\n80/tcp  open  http    nginx 1.22.1\n443/tcp open  https   nginx 1.22.1\n\nNmap done: 1 IP address (1 host up) scanned in 6.42 seconds",
    mistakes: [
      "Scanning first and asking permission later — there is no 'later'. Written authorisation or your own hardware, every time.",
      "Reading 'filtered' as 'closed': a firewall is dropping probes, which says nothing about the service behind it.",
      "Running aggressive timing (-T5) against fragile devices; printers and old embedded gear can fall over.",
    ],
    safety: "Never run nmap — or any scanner — against systems you do not own or are not explicitly authorised to test. Unauthorised scanning can violate law and policy even when nothing is 'hacked'. Practice on your own lab network and deliberately vulnerable VMs.",
    docs: { label: "Nmap reference guide", url: "https://nmap.org/book/man.html" },
    tags: ["scanning", "ports", "services", "recon", "lab"],
  },
];

export function academyCountByCategory(): Record<AcademyCategory, number> {
  const counts = Object.fromEntries(
    ACADEMY_CATEGORIES.map((c) => [c, 0]),
  ) as Record<AcademyCategory, number>;
  for (const entry of ACADEMY_ENTRIES) counts[entry.category] += 1;
  return counts;
}
