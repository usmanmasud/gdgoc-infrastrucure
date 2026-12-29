// Keep existing labs in place; append new ones so saved progress stays aligned.
// Quiz answer indexes are zero-based.
  const R = (title, url) => ({ title, url });
  const G = (summary, example, article, video) => ({
    summary,
    example,
    article,
    video,
  });
  const S = ({ overview, history, definition, exampleUsage, diagramOrCode }) => {
    const sections = [`OVERVIEW\n${overview}`];
    if (history) sections.push(`HISTORY (IF ANY)\n${history}`);
    sections.push(`DEFINITION\n${definition}`, `EXAMPLE USAGE\n${exampleUsage}`);
    if (diagramOrCode) {
      sections.push(`DIAGRAMS OR CODE SNIPPETS (IF APPLICABLE)\n${diagramOrCode}`);
    }
    return sections.join("\n\n");
  };

  // Keep this ID stable once topic contributions are enabled. If a topic title
  // needs to change later, preserve its existing ID and migrate it explicitly.
  const topicGuideId = (moduleId, topic) =>
    `${moduleId}-${topic
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}`;

  const modules = [
    {
      id: "w1",
      week: 1,
      date: "2026-10-08",
      tag: "Foundations",
      title: "Reboot: Linux Refresher & Bash Scripting",
      summary:
        "A quick check on last semester's Linux fundamentals, then from typing commands to automating them with Bash.",
      objectives: [
        "Navigate and manage files and directories without thinking about it",
        "Read and change permissions, owners, users and groups",
        "Inspect processes and services with ps, top, systemctl and journalctl",
        "Write Bash scripts with variables, arguments, conditionals, loops and exit codes",
        "Schedule recurring jobs with cron",
      ],
      topics: [
        "Filesystem hierarchy recap: /etc, /var, /home, /usr, /tmp",
        "Permissions: rwx, octal notation, chmod, chown, users & groups",
        "Processes & services: ps, top, kill, systemctl, journalctl",
        "Pipes, redirection, grep, find, wc, sort, uniq",
        "Bash: shebang, variables, $1 $@ $?, if/for/while, functions",
        "Scheduling with cron and crontab syntax",
      ],
      guides: [
        G(
          S({
            overview:
              "Linux keeps system and user files in one directory tree rooted at /. Learning the standard locations makes it easier to find configuration, logs, software, and user data without relying on distribution-specific guesses.",
            history:
              "The Filesystem Hierarchy Standard grew out of differences among Unix-like systems and distributions. It documents a shared layout so software and administrators can make more consistent assumptions about where files belong.",
            definition:
              "/etc is for host configuration, /var for changing data such as logs and caches, /home for users' personal files, /usr for most installed programs and shared read-only data, and /tmp for temporary files. The root directory contains the whole hierarchy.",
            exampleUsage:
              "When troubleshooting SSH, look for service configuration under /etc/ssh and investigate logs with the system's logging tools. Avoid treating these conventional locations as interchangeable: configuration, changing state, and user data have different purposes.",
            diagramOrCode:
              "/\n├── etc/   configuration\n├── var/   changing data and logs\n├── home/  user files\n├── usr/   installed programs and shared data\n└── tmp/   temporary files\n\nls /etc/ssh\nls /var/log",
          }),
          "ls /etc/ssh\nls /var/log",
          R("Linux Foundation: Filesystem Hierarchy Standard", "https://refspecs.linuxfoundation.org/FHS_3.0/fhs/index.html"),
          R("Linux filesystem hierarchy explained", "https://www.youtube.com/watch?v=yB28vsM2lBQ"),
        ),
        G(
          S({
            overview:
              "Linux permissions control who can read, change, or execute a file. Every file has an owner and group, and permissions are evaluated separately for the owner, members of the group, and everyone else.",
            history:
              "The owner/group/others permission model comes from Unix's multi-user design: one operating system must let users share files while limiting access to private or administrative data.",
            definition:
              "For files, read means view contents, write means change contents, and execute means run the file. For directories, these bits govern listing names, creating/removing entries, and traversing the directory. chmod changes mode bits; chown changes ownership.",
            exampleUsage:
              "For a shared team directory, assign it to the team's group and grant full access to the owner and group while denying access to other users. Use the least access needed rather than defaulting to world-writable permissions.",
            diagramOrCode:
              "rwx rwx ---\nowner group others\n\n# 7 = read + write + execute; 0 = no access\nsudo chown devops:infra shared\nsudo chmod 770 shared",
          }),
          "sudo chown devops:infra shared\nsudo chmod 770 shared",
          R("Red Hat: Linux file permissions explained", "https://www.redhat.com/en/blog/linux-file-permissions-explained"),
          R("Linux file permissions tutorial", "https://www.youtube.com/watch?v=twnDb1Xs68I"),
        ),
        G(
          S({
            overview:
              "A running program is a process, while a service is typically a long-running process managed by the operating system. Inspecting both process state and service logs helps distinguish a stopped service from an application error.",
            history:
              "Linux distributions traditionally used several init and service-management systems. systemd became a widely adopted manager for system startup and services; its tools provide a consistent way to control units and inspect their journals.",
            definition:
              "ps takes a process snapshot, top shows changing resource use, and kill sends a signal to a process. systemctl queries or changes systemd units; journalctl searches the systemd journal, including messages associated with a service.",
            exampleUsage:
              "If a web service is unavailable, check whether its process is consuming resources, inspect the service's active state, then read recent logs before restarting it. Diagnose first so a restart does not hide the original failure.",
            diagramOrCode:
              "ps aux --sort=-%cpu | head\nsystemctl status ssh\njournalctl -u ssh -n 20",
          }),
          "ps aux --sort=-%cpu | head\nsystemctl status ssh\njournalctl -u ssh -n 20",
          R("freedesktop.org: systemctl command reference", "https://www.freedesktop.org/software/systemd/man/latest/systemctl.html"),
          R("Akamai: systemctl and journalctl", "https://www.youtube.com/watch?v=3kl62YSU9XA"),
        ),
        G(
          S({
            overview:
              "The Unix command line is built around small tools that read input, transform it, and write output. Pipes connect those tools in memory; redirection sends a command's output to or from a file.",
            history:
              "Pipelines are an established Unix design: composing small programs through standard input and output lets users build new workflows without writing a separate program for every task.",
            definition:
              "The pipe operator | passes standard output from the command on its left to standard input on its right. > replaces a file with standard output, >> appends, and 2> redirects standard error. grep filters text; sort, uniq, and wc summarize it.",
            exampleUsage:
              "To count error messages, filter a log case-insensitively, sort matching lines so duplicates are adjacent, count them, then sort the counts. Redirect the final report to a file for later review.",
            diagramOrCode:
              "app.log → grep errors → sort → uniq -c → sort by count → errors.txt\ngrep -i error app.log | sort | uniq -c | sort -rn > errors.txt",
          }),
          "grep -i error app.log | sort | uniq -c | sort -rn > errors.txt",
          R("GNU Bash manual: Pipelines", "https://www.gnu.org/software/bash/manual/html_node/Pipelines.html"),
          R("Linux command-line pipes and pipelines", "https://www.youtube.com/watch?v=YtxYq4R8dQE"),
        ),
        G(
          S({
            overview:
              "Bash scripts turn repeatable command-line work into a program. Scripts can accept arguments, save values in variables, branch on conditions, loop over files, and group reusable logic into functions.",
            history:
              "Bash, the Bourne Again SHell, was created for the GNU project as a freely available shell with compatibility for common Bourne-shell scripts and additional interactive and scripting features.",
            definition:
              "A shebang selects the interpreter used when a script is executed. Positional parameters such as $1 and $@ expose arguments; $? contains the previous command's exit status. A successful command conventionally exits with status 0.",
            exampleUsage:
              "A backup or deployment script can loop over supplied paths, validate each one, and stop or report failure when a command returns a nonzero status. Quote variable expansions to preserve spaces in filenames.",
            diagramOrCode:
              "#!/usr/bin/env bash\nfor file in \"$@\"; do\n  if [[ -f \"$file\" ]]; then\n    printf 'Found %s\\n' \"$file\"\n  fi\ndone",
          }),
          "#!/usr/bin/env bash\nfor file in \"$@\"; do\n  [[ -f \"$file\" ]] && printf 'Found %s\\n' \"$file\"\ndone",
          R("DataCamp: How to write a Bash script", "https://www.datacamp.com/tutorial/how-to-write-bash-script-tutorial"),
          R("Bash scripting for beginners", "https://www.youtube.com/watch?v=KRC6jGT_L5k"),
        ),
        G(
          S({
            overview:
              "cron automates recurring work such as backups, cleanup, or periodic reports. A scheduled command runs without a person entering it interactively, so its environment and output handling need to be considered.",
            history:
              "The cron scheduler originated in Unix systems and remains a common mechanism for recurring jobs on Linux, even though modern systems also offer timers and other schedulers.",
            definition:
              "A crontab entry has five time fields—minute, hour, day of month, month, and day of week—followed by a command. The cron daemon checks these entries and launches commands when their schedule matches.",
            exampleUsage:
              "A daily backup at 22:00 can be scheduled with an absolute script path. Make sure the script is executable, uses absolute paths for dependencies, and writes logs or reports failures because cron does not share an interactive shell's environment.",
            diagramOrCode:
              "# minute hour day-of-month month day-of-week command\n0 22 * * * /home/devops/scripts/backup.sh",
          }),
          "0 22 * * * /home/devops/scripts/backup.sh",
          R("Red Hat: Linux cron command", "https://www.redhat.com/en/blog/linux-cron-command"),
          R("Akamai: Cron jobs for beginners", "https://www.youtube.com/watch?v=v952m13p-b4"),
        ),
      ],
      labs: [
        "Set up your lab environment: Ubuntu VM or WSL2, VS Code and a GitHub account",
        "Complete OverTheWire Bandit levels 0–5",
        "Create user 'devops' and group 'infra'; make a shared folder only the group can write to",
        "Write backup.sh that archives a folder into a timestamped .tar.gz file",
        "Schedule backup.sh with cron for 22:00 daily and confirm with crontab -l",
        "Inspect a service: systemctl status ssh, then read its logs with journalctl",
      ],
      challenge:
        "Write sysreport.sh that prints hostname, uptime, disk usage, memory and the top 5 CPU-hungry processes, then make it runnable from any directory.",
      deliverable:
        "Create a GitHub repo called campusboard with a scripts/ folder (backup.sh, sysreport.sh) and a README.",
      resources: [
        R("OverTheWire: Bandit", "https://overthewire.org/wargames/bandit/"),
        R("Linux Journey", "https://linuxjourney.com/"),
        R("explainshell — break down any command", "https://explainshell.com/"),
        R("crontab.guru — cron expression editor", "https://crontab.guru/"),
        R("SadServers — fix broken Linux servers", "https://sadservers.com/"),
      ],
      quiz: [
        {
          q: "Which octal mode gives the owner rwx and everyone else read-only?",
          o: ["777", "744", "755", "700"],
          a: 1,
          e: "7 = rwx for the owner, 4 = r-- for group and others. 755 would also give execute.",
        },
        {
          q: "What does #!/bin/bash on the first line of a script do?",
          o: [
            "Comments out the line",
            "Tells the system which interpreter runs the script",
            "Makes the file executable",
            "Imports Bash libraries",
          ],
          a: 1,
          e: "The shebang picks the interpreter. You still need chmod +x to make the file executable.",
        },
        {
          q: "What does $? hold right after a command runs?",
          o: [
            "The script's PID",
            "The number of arguments",
            "The exit status of the last command",
            "The last argument",
          ],
          a: 2,
          e: "0 means success; anything else is an error code.",
        },
        {
          q: "Which cron expression runs a job every day at 22:00?",
          o: ["22 0 * * *", "0 22 * * *", "* 22 * * *", "0 0 22 * *"],
          a: 1,
          e: "Fields are minute, hour, day-of-month, month, day-of-week. '* 22' would run every minute of that hour.",
        },
        {
          q: "Which command shows the logs of the nginx systemd service?",
          o: [
            "cat nginx.log",
            "systemctl logs nginx",
            "journalctl -u nginx",
            "ps aux | grep nginx",
          ],
          a: 2,
          e: "journalctl -u <unit> reads the journal for one unit.",
        },
      ],
    },
    {
      id: "w2",
      week: 2,
      date: "2026-10-15",
      tag: "Foundations",
      title: "Networking for Cloud Engineers",
      summary:
        "How a request travels from a browser to a server, and the tools you use when it doesn't arrive.",
      objectives: [
        "Explain the TCP/IP model and what happens when you open a URL",
        "Read IP addresses, private ranges and CIDR blocks",
        "Diagnose problems with ping, dig, curl, ss and traceroute",
        "Serve a website with NGINX and protect it with a firewall",
      ],
      topics: [
        "OSI vs TCP/IP models; TCP vs UDP",
        "IPv4 addressing, private ranges, subnets and CIDR",
        "DNS: A, AAAA, CNAME, MX, TXT records and resolution",
        "Common ports: 22, 53, 80, 443, 3306, 5432",
        "HTTP methods and status codes; HTTPS and TLS",
        "NAT, firewalls, load balancers and reverse proxies",
      ],
      guides: [
        G(
          S({
            overview:
              "Layered network models help engineers describe where a problem occurs, from an application's protocol down to signals on a link. OSI is a seven-layer teaching and diagnostic model; TCP/IP is the practical suite used by Internet-connected systems.",
            history:
              "The International Organization for Standardization developed the OSI reference model to describe interoperable networking. The TCP/IP protocols emerged from research networking and became the foundation of the public Internet.",
            definition:
              "TCP establishes a connection and provides ordered delivery, retransmission, and flow control. UDP sends independent datagrams without guaranteeing delivery or order. Neither protocol is universally better; the application chooses based on its needs.",
            exampleUsage:
              "A web page normally uses TCP for its application connection, while a basic DNS lookup often uses UDP. DNS and other protocols can also use TCP when required, so identify the actual protocol rather than assuming from a service name alone.",
            diagramOrCode:
              "OSI: Application → Presentation → Session → Transport → Network → Data Link → Physical\nTCP/IP: Application → Transport → Internet → Link\nTCP: reliable, ordered stream | UDP: datagrams, no delivery guarantee",
          }),
          "Use TCP for an SSH or HTTPS session; a basic DNS query commonly uses UDP.",
          R("Cloudflare: What is the OSI model?", "https://www.cloudflare.com/learning/network-layer/what-is-the-osi-model/"),
          R("TCP vs UDP explained", "https://www.youtube.com/watch?v=2VkYbS1SdX0"),
        ),
        G(
          S({
            overview:
              "IPv4 addresses identify interfaces, while subnetting divides address space into network portions and host portions. Private IPv4 ranges are intended for internal networks and are not globally routed directly on the public Internet.",
            history:
              "Classless Inter-Domain Routing (CIDR) replaced the older class-based allocation model so networks could be assigned address blocks of more flexible sizes and Internet routing tables could be aggregated.",
            definition:
              "CIDR notation appends /N to an address; N is the number of leading bits in the network prefix. A /24 contains 256 total addresses, while a /26 contains 64 total addresses. Traditional IPv4 subnets reserve network and broadcast addresses, so usable host counts are usually lower.",
            exampleUsage:
              "Dividing 10.0.0.0/24 into four equal /26 networks creates blocks beginning at .0, .64, .128, and .192. Plan subnets so they do not overlap and leave room for expected hosts and future growth.",
            diagramOrCode:
              "10.0.0.0/24\n├── 10.0.0.0/26\n├── 10.0.0.64/26\n├── 10.0.0.128/26\n└── 10.0.0.192/26",
          }),
          "10.0.0.0/24 split into four /26 networks gives 10.0.0.0/26, .64/26, .128/26, and .192/26.",
          R("Cloudflare: What is a subnet?", "https://www.cloudflare.com/learning/network-layer/what-is-a-subnet/"),
          R("NetworkChuck: Subnet your home network", "https://www.youtube.com/watch?v=mJ_5qeqGOaI"),
        ),
        G(
          S({
            overview:
              "The Domain Name System lets applications use names instead of memorizing IP addresses. A lookup can involve a local cache, a recursive resolver, and authoritative servers that publish records for a domain.",
            history:
              "DNS replaced the centrally maintained HOSTS.TXT file as the network grew. Its distributed, hierarchical design lets domain owners manage records while resolvers find and cache answers.",
            definition:
              "An A record maps a name to IPv4; AAAA maps it to IPv6; CNAME aliases one name to another; MX identifies mail exchangers; and TXT publishes text used for verification and email policies. Records have TTLs that influence how long answers are cached.",
            exampleUsage:
              "When a site fails to resolve, query its A or AAAA record and compare the returned address with the expected service. To troubleshoot mail delivery, inspect MX records and then verify the target mail host separately.",
            diagramOrCode:
              "browser → recursive resolver → authoritative DNS\nA: example.com → IPv4\nAAAA: example.com → IPv6\nMX: example.com → mail host\ndig example.com A\ndig example.com MX +short",
          }),
          "dig example.com A\ndig example.com MX +short",
          R("Cloudflare: DNS records", "https://www.cloudflare.com/learning/dns/dns-records/"),
          R("PowerCert: DNS records explained", "https://www.youtube.com/watch?v=HnUDtycXSNE"),
        ),
        G(
          S({
            overview:
              "An IP address routes traffic to a host or interface; a port helps the transport layer deliver it to the right application endpoint. Ports are essential when one machine runs several network services.",
            definition:
              "TCP and UDP each have 16-bit port numbers from 0 through 65535. Common defaults are 22 for SSH, 53 for DNS, 80 for HTTP, 443 for HTTPS, 3306 for MySQL, and 5432 for PostgreSQL, but administrators can configure services to listen elsewhere.",
            exampleUsage:
              "If a web app is unreachable, check that the server listens on the expected port, the process is bound to the right interface, and firewall rules allow traffic from the intended sources. A listening socket alone does not prove the application is healthy.",
            diagramOrCode:
              "client IP:ephemeral-port → server IP:443 → HTTPS service\nss -tulpn",
          }),
          "ss -tulpn\n# Common ports: 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS",
          R("Cloudflare: What is a computer port?", "https://www.cloudflare.com/learning/network-layer/what-is-a-computer-port/"),
          R("PowerCert: Network ports explained", "https://www.youtube.com/watch?v=g2fT-g9PX9o"),
        ),
        G(
          S({
            overview:
              "HTTP defines how clients request resources and how servers respond. Understanding methods, headers, and status codes helps diagnose web behavior and design APIs; HTTPS protects the connection against eavesdropping and tampering.",
            history:
              "HTTP was created for the World Wide Web and has evolved from simple document retrieval into a general protocol for web applications and APIs. HTTPS adds transport security using TLS.",
            definition:
              "A request has a method, target, headers, and sometimes a body; a response has a status code, headers, and optional body. GET retrieves, POST submits or creates, PUT replaces, PATCH partially updates, and DELETE requests removal. Status families 2xx, 3xx, 4xx, and 5xx indicate success, redirection, client error, and server error.",
            exampleUsage:
              "Use a HEAD request to inspect response headers without downloading the full body. If a request returns 404, investigate the URL or routing; a 5xx response points toward a server-side failure.",
            diagramOrCode:
              "client -- HTTPS request (method, path, headers) --> server\nclient <-- HTTPS response (status, headers, body) -- server\ncurl -I https://example.com",
          }),
          "curl -I https://example.com\n# Check the response status, such as 200, 301, or 404.",
          R("MDN: An overview of HTTP", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview"),
          R("PowerCert: SSL, TLS, HTTP, and HTTPS", "https://www.youtube.com/watch?v=hExRDVZHhig"),
        ),
        G(
          S({
            overview:
              "These network components solve different problems and are often combined. NAT changes address information, firewalls enforce traffic rules, reverse proxies handle incoming application requests, and load balancers distribute work across backends.",
            history:
              "Network Address Translation became widely used as organizations connected private networks to the Internet and public IPv4 addresses became scarce. Reverse proxies and load balancers grew more important as web services became distributed across multiple servers.",
            definition:
              "NAT translates source or destination addresses, often allowing private hosts to share a public address. A firewall permits or denies traffic by rules. A reverse proxy receives requests on behalf of servers; a load balancer selects among multiple backends to improve capacity or availability.",
            exampleUsage:
              "For a small web deployment, allow administrative SSH only from a trusted range, expose HTTPS to users, and place a reverse proxy in front of application instances. Keep internal services private and send only required traffic through each layer.",
            diagramOrCode:
              "client → firewall → reverse proxy / load balancer → app instances\nprivate host → NAT gateway → public network",
          }),
          "sudo ufw allow 22/tcp\nsudo ufw allow 80/tcp\nsudo ufw enable",
          R("F5: What is a reverse proxy?", "https://www.f5.com/glossary/reverse-proxy"),
          R("Reverse proxy and load balancer overview", "https://www.youtube.com/watch?v=NWnBPb-BS2o"),
        ),
      ],
      labs: [
        "Find your IP address, default gateway and DNS server (ip a, ip route, resolvectl status)",
        "Run dig google.com, then curl -I https://google.com and explain each header",
        "Use traceroute (or mtr) to count the hops to a website",
        "Install NGINX, serve your own index.html and open it in a browser",
        "Enable ufw: allow SSH and HTTP only, then verify with ss -tulpn",
        "Subnetting drill: split 10.0.0.0/24 into four /26 subnets and list each range",
      ],
      challenge:
        "Break your NGINX config on purpose (wrong port, missing semicolon), then fix it using nginx -t and /var/log/nginx/error.log.",
      deliverable:
        "Add CampusBoard v1 (a static HTML events page) to your repo and serve it with NGINX on your Linux machine.",
      resources: [
        R("Cloudflare Learning Center", "https://www.cloudflare.com/learning/"),
        R(
          "MDN: An overview of HTTP",
          "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview",
        ),
        R(
          "NGINX Beginner's Guide",
          "https://nginx.org/en/docs/beginners_guide.html",
        ),
        R("cidr.xyz — visual CIDR calculator", "https://cidr.xyz/"),
      ],
      quiz: [
        {
          q: "How many usable host addresses does a /24 network have?",
          o: ["256", "254", "255", "128"],
          a: 1,
          e: "2^8 = 256, minus the network and broadcast addresses.",
        },
        {
          q: "Which DNS record maps a name to an IPv4 address?",
          o: ["CNAME", "MX", "A", "TXT"],
          a: 2,
          e: "A is IPv4, AAAA is IPv6, CNAME is an alias to another name.",
        },
        {
          q: "What is the default port for HTTPS?",
          o: ["80", "8080", "22", "443"],
          a: 3,
          e: "HTTP uses 80, HTTPS uses 443.",
        },
        {
          q: "NGINX returns 502 Bad Gateway. What is the most likely cause?",
          o: [
            "The domain name doesn't exist",
            "The app behind the proxy isn't responding",
            "The user isn't logged in",
            "The page was moved",
          ],
          a: 1,
          e: "502 means the proxy reached out to its upstream and got no valid response.",
        },
        {
          q: "Which of these is a private IP address?",
          o: ["8.8.8.8", "192.168.1.10", "172.217.3.110", "41.58.10.2"],
          a: 1,
          e: "Private ranges: 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16.",
        },
      ],
    },
    {
      id: "w3",
      week: 3,
      date: "2026-10-22",
      tag: "Foundations",
      title: "Git & GitHub Collaboration",
      summary:
        "Version control the way teams actually use it: branches, pull requests, reviews and fixing mistakes.",
      objectives: [
        "Use Git every day: stage, commit, inspect history and compare changes",
        "Branch, merge and resolve conflicts with confidence",
        "Collaborate through forks, pull requests, reviews and issues",
        "Write clear commit messages and READMEs",
      ],
      topics: [
        "Working directory, staging area and repository",
        "Commits, log, diff, show",
        "Branches; merge vs rebase; resolving conflicts",
        "Remotes: clone, fork, fetch, pull, push; SSH keys",
        "Pull requests, code review, issues and GitHub Projects",
        ".gitignore, conventional commits, undoing mistakes (revert, reset, reflog)",
      ],
      guides: [
        G(
          S({
            overview:
              "Git separates files you are editing from the changes you have selected for the next snapshot. This lets you review and group related edits deliberately instead of committing every change in the folder.",
            history:
              "Git was created in 2005 to support development of the Linux kernel. Its distributed design gives each clone a full repository history and allows work without a continuously available central server.",
            definition:
              "The working directory contains checked-out files, the index (staging area) records the content selected for the next commit, and the repository stores commits and references. git add updates the index; git commit records it.",
            exampleUsage:
              "Before committing, inspect the overall working tree, stage only the intended files or hunks, and review the staged diff. This catches accidental secrets, generated files, or unrelated edits.",
            diagramOrCode:
              "working directory --git add--> staging area --git commit--> repository\n\ngit status --short\ngit add app.js\ngit diff --cached",
          }),
          "git status --short\ngit add app.js\ngit diff --cached",
          R("Pro Git: Recording changes to the repository", "https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository"),
          R("Git working tree and staging area explained", "https://www.youtube.com/watch?v=BIjrKuJGTxw"),
        ),
        G(
          S({
            overview:
              "Commits create a navigable history of project snapshots. Reading that history helps explain when a behavior changed, compare versions, and identify the smallest change that introduced a problem.",
            definition:
              "A Git commit references a snapshot plus metadata such as author, timestamp, message, and parent commit. git log lists commits, git diff compares content, and git show displays a commit and its changes.",
            exampleUsage:
              "When investigating a regression, inspect recent commits, compare the last known good revision with the current one, and read the patch for a suspicious commit. A concise commit message should explain the intent, not merely repeat the filenames.",
            diagramOrCode:
              "A -- B -- C (HEAD)\n\n git log --oneline --graph -5\n git diff HEAD~1 HEAD\n git show HEAD",
          }),
          "git log --oneline --graph -5\ngit diff HEAD~1 HEAD\ngit show HEAD",
          R("Pro Git: Viewing the commit history", "https://git-scm.com/book/en/v2/Git-Basics-Viewing-the-Commit-History"),
          R("Git log, diff, and show tutorial", "https://www.youtube.com/watch?v=Uh-LPRNowuw"),
        ),
        G(
          S({
            overview:
              "Branches let people develop features or fixes without changing the main line of work. Combining branches requires integrating their changes and resolving conflicts when both sides edit the same content.",
            definition:
              "A branch is a movable reference to a commit. Merge joins histories and may create a merge commit; rebase replays commits on a new base, producing new commit IDs. Do not rebase shared commits unless the team agrees, because rewriting published history disrupts collaborators.",
            exampleUsage:
              "Fetch the latest main branch, then merge it into a feature branch before opening a pull request. If a conflict appears, edit the marked files, test the result, stage the resolutions, and finish the merge.",
            diagramOrCode:
              "main:    A---B---C\nfeature:      \\---D---E\nmerge:   A---B---C---M\n                 \\---D---E\n\ngit switch feature/login\ngit fetch origin\ngit merge origin/main",
          }),
          "git switch feature/login\ngit fetch origin\ngit merge origin/main",
          R("Atlassian: Merging vs. rebasing", "https://www.atlassian.com/git/tutorials/merging-vs-rebasing"),
          R("Git branches, merging, and rebasing", "https://www.youtube.com/watch?v=s_0zDVQV0uw"),
        ),
        G(
          S({
            overview:
              "Remotes connect a local repository to hosted or shared repositories so developers can exchange commits. They support team collaboration while each developer retains a complete local history.",
            definition:
              "A remote is a short name associated with a repository URL. clone creates a local repository from a remote; fetch downloads objects and refs without integrating them; pull fetches and integrates; push sends local commits. A fork is a separate hosted copy, often used when you cannot push to the original.",
            exampleUsage:
              "Check the remote URL before publishing, fetch updates from the shared repository, and push a feature branch with an upstream tracking reference. SSH keys authenticate without repeatedly entering a password.",
            diagramOrCode:
              "local clone ↔ origin (your fork)\n                 ↕ pull request\n              upstream (source repo)\n\ngit remote -v\ngit fetch origin\ngit push -u origin feature/login",
          }),
          "git remote -v\ngit fetch origin\ngit push -u origin feature/login",
          R("Pro Git: Working with remotes", "https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes"),
          R("Git remotes and collaboration", "https://www.youtube.com/watch?v=sjvpifNawJ8"),
        ),
        G(
          S({
            overview:
              "Pull requests create a shared place to review proposed code before it is merged. They connect a branch's changes with discussion, automated checks, and a decision to approve or request revisions.",
            definition:
              "A pull request compares a source branch with a target branch. Reviewers examine the diff and context, leave comments, and may approve or request changes. Issues describe work or problems; GitHub Projects organizes issues and pull requests into views and workflows.",
            exampleUsage:
              "Push a focused feature branch, open a pull request against main, summarize the change and test evidence, and link the relevant issue. Address review comments with follow-up commits and wait for required checks before merging.",
            diagramOrCode:
              "issue → feature branch → pull request → review + checks → merge\n\ngit push -u origin feature/login\n# Open a PR from feature/login to main.",
          }),
          "git push -u origin feature/login\n# Open a pull request from feature/login to main.",
          R("GitHub Docs: About pull requests", "https://docs.github.com/en/pull-requests/reference/pull-requests"),
          R("Pull requests and code review explained", "https://www.youtube.com/watch?v=alelnY4MR6A"),
        ),
        G(
          S({
            overview:
              "Repository hygiene keeps generated files and local secrets out of commits, while consistent commit messages make project history easier to scan. Git offers several recovery tools, but they have different effects on shared history.",
            definition:
              ".gitignore patterns tell Git which untracked paths to ignore; they do not remove files already tracked. Conventional Commits use a structured message such as type(scope): description. revert creates a new undo commit, reset moves a branch reference, and reflog records recent reference movements.",
            exampleUsage:
              "Ignore a local .env file before adding it, write a message such as fix(api): handle timeout, and use git revert for a change already shared with others. Use reset only when you understand which commits and working-tree changes it will move or discard.",
            diagramOrCode:
              "echo .env >> .gitignore\ngit commit -m \"fix(api): handle timeout\"\ngit revert HEAD\n\ngit status --short",
          }),
          "echo .env >> .gitignore\ngit commit -m \"fix(api): handle timeout\"\ngit revert HEAD",
          R("GitHub Docs: Ignoring files", "https://docs.github.com/en/get-started/git-basics/ignoring-files"),
          R("Git undo commands: revert, reset, and reflog", "https://www.youtube.com/watch?v=B84rKj_QWtI"),
        ),
      ],
      labs: [
        "Generate an SSH key and add it to your GitHub account",
        "Complete the 'Introduction Sequence' on Learn Git Branching",
        "Create a feature branch, make 3 commits and open a pull request to main",
        "Create a merge conflict on purpose and resolve it",
        "Team exercise: fork github.com/usmanmasud/infra-cluster-members, add your profile card, open a PR and review a teammate's PR (steps in its README)",
        "Add a .gitignore and a README with setup instructions to CampusBoard",
      ],
      challenge:
        "Recover a deleted branch with git reflog, then revert a bad commit that has already been pushed.",
      deliverable:
        "CampusBoard has a clean history, a README, at least one merged PR and GitHub Issues for the next tasks.",
      resources: [
        R(
          "Cluster members repo (team exercise)",
          "https://github.com/usmanmasud/infra-cluster-members",
        ),
        R(
          "Members Wall",
          "https://usmanmasud.github.io/infra-cluster-members/",
        ),
        R("Learn Git Branching", "https://learngitbranching.js.org/"),
        R("Pro Git (free book)", "https://git-scm.com/book/en/v2"),
        R("GitHub Skills — interactive courses", "https://skills.github.com/"),
        R("GitHub Docs: Get started", "https://docs.github.com/en/get-started"),
      ],
      quiz: [
        {
          q: "Which command stages every change in the current folder?",
          o: [
            "git commit -a",
            "git add .",
            "git stage --all-files",
            "git push",
          ],
          a: 1,
          e: "git add . stages new, modified and deleted files under the current directory.",
        },
        {
          q: "git pull is essentially…",
          o: [
            "git fetch + git merge",
            "git push + git fetch",
            "git clone again",
            "git reset --hard",
          ],
          a: 0,
          e: "pull fetches remote changes and merges (or rebases) them into your branch.",
        },
        {
          q: "What's the safe way to undo a commit that is already pushed to a shared branch?",
          o: [
            "git reset --hard HEAD~1 then force-push",
            "Delete the repository",
            "git revert <commit>",
            "git checkout main",
          ],
          a: 2,
          e: "revert adds a new commit that undoes the change without rewriting shared history.",
        },
        {
          q: "What is a pull request?",
          o: [
            "A command that downloads code",
            "A request to merge one branch into another, with review",
            "A GitHub billing plan",
            "A way to delete branches",
          ],
          a: 1,
          e: "PRs are where teams discuss, review and test changes before merging.",
        },
        {
          q: "Which file tells Git which files to leave untracked?",
          o: [".gitconfig", ".gitkeep", ".gitignore", "README.md"],
          a: 2,
          e: "Put build output, secrets (.env) and dependencies in .gitignore.",
        },
      ],
    },
    {
      id: "w4",
      week: 4,
      date: "2026-10-29",
      tag: "Containers",
      title: "Containers with Docker",
      summary:
        "Package an app and everything it needs into an image that runs the same way on any machine or cloud.",
      objectives: [
        "Explain containers vs virtual machines",
        "Run, inspect, debug and clean up containers",
        "Write small, efficient Dockerfiles",
        "Persist data with volumes and publish ports",
      ],
      topics: [
        "Containers vs VMs; images, layers and tags",
        "docker run, ps, logs, exec, stop, rm, images, rmi",
        "Dockerfile: FROM, WORKDIR, COPY, RUN, ENV, EXPOSE, CMD",
        "Port mapping, volumes and bind mounts",
        ".dockerignore, multi-stage builds, image size and security",
        "Registries: Docker Hub and Artifact Registry",
      ],
      guides: [
        G(
          S({
            overview:
              "Containers package an application and its runtime dependencies so it can run consistently across development, testing, and production. They start quickly and use fewer resources than full virtual machines, but they still rely on isolation boundaries that must be configured and maintained.",
            history:
              "Containers build on operating-system isolation features such as namespaces and control groups. Docker's release in 2013 helped make image-based container workflows accessible to application teams and popularized a common packaging format.",
            definition:
              "An image is a read-only, layered template; a container is an instance created from that image with its own writable layer and isolated process view. A VM virtualizes hardware and usually runs a separate guest kernel, while a container shares the host kernel.",
            exampleUsage:
              "Run a small NGINX image on the host's port 8080, inspect the running container, then remove it when finished. Tag images with meaningful versions so teams can identify exactly what they are deploying.",
            diagramOrCode:
              "container: app + libraries + isolated process → shared host kernel\nVM: app + libraries + guest OS/kernel → virtual hardware\ndocker run --name web -d -p 8080:80 nginx:alpine",
          }),
          "docker run --name web -d -p 8080:80 nginx:alpine\ndocker ps",
          R("Docker Docs: What is a container?", "https://docs.docker.com/learn/content/what-is-a-container/"),
          R("Docker: What is a container?", "https://www.youtube.com/watch?v=W1kWqFkiu7k"),
        ),
        G(
          S({
            overview:
              "The Docker command-line interface is the everyday control surface for building images and running containers. A common workflow is to start a container, inspect its status and output, troubleshoot it, and clean up the resources when finished.",
            definition:
              "docker run creates and starts a container; ps lists containers; logs reads its output; exec runs a command inside a running container; stop requests a graceful stop; rm removes a container. Image commands such as images and rmi list or remove local image references.",
            exampleUsage:
              "If an application container starts but behaves incorrectly, check its status and logs first, then use exec to inspect the runtime environment. Stop and remove only the intended container; removing a container does not necessarily remove its image or persistent volumes.",
            diagramOrCode:
              "image → docker run → container → logs / exec → stop → rm\ndocker ps -a\ndocker logs web\ndocker exec -it web sh\ndocker stop web && docker rm web",
          }),
          "docker ps -a\ndocker logs web\ndocker exec -it web sh\ndocker stop web && docker rm web",
          R("Docker Docs: Container CLI reference", "https://docs.docker.com/reference/cli/docker/container/"),
          R("Docker CLI commands for beginners", "https://www.youtube.com/watch?v=fCzQqkuTUbk"),
        ),
        G(
          S({
            overview:
              "A Dockerfile is a version-controlled recipe for building an image. Clear, repeatable instructions make it easier to reproduce an environment, review changes, and automate the same build in local development and CI.",
            definition:
              "FROM selects a base image; WORKDIR sets the working directory; COPY adds files from the build context; RUN executes build-time commands; ENV sets environment variables; EXPOSE documents an intended container port; CMD supplies the default command. EXPOSE alone does not publish a host port.",
            exampleUsage:
              "For a Node application, begin with a maintained base image, set a work directory, install dependencies from the lockfile, copy source, and define the startup command. Order stable dependency steps before frequently changing source to improve build caching.",
            diagramOrCode:
              "FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nEXPOSE 3000\nCMD [\"npm\", \"start\"]",
          }),
          "FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nCMD [\"npm\", \"start\"]",
          R("Docker Docs: Write your first Dockerfile", "https://docs.docker.com/learn/content/write-your-first-dockerfile/"),
          R("Dockerfile tutorial for beginners", "https://www.youtube.com/watch?v=2lvO-R4iK8w"),
        ),
        G(
          S({
            overview:
              "Containers are replaceable, so applications must deliberately expose network ports and persist data that should outlive a container. Port publishing and storage mounts connect the isolated container to selected host resources.",
            definition:
              "A published port maps a host address and port to a container port. A Docker volume is managed by Docker and persists independently of a container; a bind mount maps a specific host path into the container, which is useful for source files but ties the container to that host path.",
            exampleUsage:
              "Publish NGINX container port 80 as host port 8080 to reach it from a browser. Mount a named volume at the database's data directory so replacing the database container does not erase stored records.",
            diagramOrCode:
              "browser → host:8080 → container:80\nhost directory → bind mount → container path\nDocker-managed volume → container data path\ndocker run -d -p 8080:80 -v site-data:/usr/share/nginx/html nginx",
          }),
          "docker run -d -p 8080:80 -v site-data:/usr/share/nginx/html nginx",
          R("Docker Docs: Volumes", "https://docs.docker.com/engine/storage/volumes/"),
          R("Docker ports and volumes explained", "https://www.youtube.com/watch?v=veqqSgZfPBs"),
        ),
        G(
          S({
            overview:
              "Production images should contain only what the application needs to run. Smaller build contexts and multi-stage builds can reduce build time, image size, attack surface, and the chance of accidentally copying local files or secrets.",
            definition:
              ".dockerignore excludes matching paths from the build context sent to the builder. Multi-stage builds use separate FROM stages and copy only selected artifacts into the final stage, leaving compilers and intermediate files behind. Image security also depends on maintained base images, minimal privileges, and vulnerability review.",
            exampleUsage:
              "Exclude version-control data, local dependencies, and secret files from the build context. Compile or bundle the application in a builder stage, then copy only the runtime output and required libraries into the production stage.",
            diagramOrCode:
              ".git\nnode_modules\n.env\n\nFROM node:22-alpine AS build\nWORKDIR /app\nCOPY . .\nRUN npm ci && npm run build\nFROM nginx:alpine\nCOPY --from=build /app/dist /usr/share/nginx/html",
          }),
          "printf 'node_modules\\n.git\\n.env\\n' > .dockerignore",
          R("Docker Docs: Multi-stage builds", "https://docs.docker.com/build/building/multi-stage/"),
          R("Docker multi-stage builds", "https://www.youtube.com/watch?v=roF9gpfp4rI"),
        ),
        G(
          S({
            overview:
              "A registry is the distribution point between image builds and deployments. Publishing a versioned image lets another machine or cloud service pull the same artifact that passed testing.",
            definition:
              "A registry stores repositories of image manifests and layers. A tag is a human-readable reference that can be moved; a digest identifies exact image content. Docker Hub is a widely used hosted registry, while Artifact Registry provides repository access integrated with Google Cloud identity and permissions.",
            exampleUsage:
              "Tag a tested image with its target repository and release version, authenticate to the registry, and push it. In deployment, prefer an immutable digest or a controlled version tag so the running service can be traced to a specific build.",
            diagramOrCode:
              "build → tag → authenticate → push → deploy/pull\n\ndocker tag campusboard:latest REGION-docker.pkg.dev/PROJECT/REPO/campusboard:v1\ndocker push REGION-docker.pkg.dev/PROJECT/REPO/campusboard:v1",
          }),
          "docker tag campusboard:latest REGION-docker.pkg.dev/PROJECT/REPO/campusboard:v1\ndocker push REGION-docker.pkg.dev/PROJECT/REPO/campusboard:v1",
          R("Google Cloud: Push and pull Docker images", "https://cloud.google.com/artifact-registry/docs/docker/pushing-and-pulling"),
          R("Docker image registries and publishing", "https://www.youtube.com/watch?v=euJPx0QGUR4"),
        ),
      ],
      labs: [
        "Install Docker (Docker Desktop or Docker Engine on Ubuntu) and run hello-world",
        "Run NGINX in a container on port 8080 and open it in your browser",
        "Exec into a running container, look around its filesystem, then read its logs",
        "Write a Dockerfile for CampusBoard using nginx:alpine and your static files",
        "Build, tag and run your image; compare the sizes of nginx and nginx:alpine",
        "Push your image to Docker Hub",
      ],
      challenge:
        "Containerize a small API (Node or Python) with a multi-stage Dockerfile and get the final image under 100 MB.",
      deliverable:
        "CampusBoard runs anywhere with docker run -p 8080:80 <you>/campusboard.",
      resources: [
        R("Docker: Get started", "https://docs.docker.com/get-started/"),
        R(
          "Play with Docker (browser lab)",
          "https://labs.play-with-docker.com/",
        ),
        R(
          "Dockerfile reference",
          "https://docs.docker.com/reference/dockerfile/",
        ),
        R(
          "Docker build best practices",
          "https://docs.docker.com/build/building/best-practices/",
        ),
      ],
      quiz: [
        {
          q: "What is the key difference between a container and a virtual machine?",
          o: [
            "Containers need more RAM",
            "Containers share the host's kernel",
            "VMs can't run Linux",
            "Containers always run in the cloud",
          ],
          a: 1,
          e: "VMs virtualize hardware and run a full OS; containers isolate processes on a shared kernel.",
        },
        {
          q: "What does -p 8080:80 do in docker run?",
          o: [
            "Container port 8080 → host port 80",
            "Host port 8080 → container port 80",
            "Limits the container to 80% CPU",
            "Sets the process priority",
          ],
          a: 1,
          e: "The format is HOST:CONTAINER.",
        },
        {
          q: "Which Dockerfile instruction sets the default command when the container starts?",
          o: ["RUN", "FROM", "CMD", "COPY"],
          a: 2,
          e: "RUN executes at build time; CMD sets the runtime default.",
        },
        {
          q: "You need database files to survive when the container is removed. Use a…",
          o: ["Volume", "Larger image", "Second CMD", "Different tag"],
          a: 0,
          e: "A container's writable layer is deleted with the container; volumes are not.",
        },
        {
          q: "Why use multi-stage builds?",
          o: [
            "To run two containers at once",
            "To get smaller final images without build tools",
            "To make builds slower but safer",
            "They're required by Docker Hub",
          ],
          a: 1,
          e: "Build in one stage, copy only the output into a slim runtime stage.",
        },
      ],
    },
    {
      id: "w5",
      week: 5,
      date: "2026-11-05",
      tag: "Containers",
      title: "Multi-Service Apps with Docker Compose",
      summary:
        "Real apps are frontend + API + database. Describe the whole stack in one file and start it with one command.",
      objectives: [
        "Describe a multi-container app in compose.yaml",
        "Understand container networking and service discovery",
        "Handle configuration and secrets with environment variables",
        "Put a reverse proxy in front of several services",
      ],
      topics: [
        "compose.yaml: services, image/build, ports, volumes, networks, depends_on",
        "Service names as DNS inside a Compose network",
        "Environment variables, .env files and keeping secrets out of Git",
        "Healthchecks and start-up order",
        "Reverse proxy pattern with NGINX",
        "The Twelve-Factor App basics",
      ],
      guides: [
        G(
          S({
            overview:
              "A real application commonly needs several cooperating processes, such as a web server, API, and database. Docker Compose describes those components together so developers can start and manage the stack consistently.",
            definition:
              "A Compose file is YAML with services and optional shared networks, volumes, and secrets. A service can build an image or use a published image, publish ports, mount data, and declare dependencies. Compose applies the configuration when creating or updating the application's containers.",
            exampleUsage:
              "Define an API and database as separate services. Publish only the API to the host, give the database a persistent volume, and let the API connect over the Compose network using the database service name.",
            diagramOrCode:
              "services:\n  web:\n    image: nginx:alpine\n    ports: [\"8080:80\"]\n  api:\n    build: ./api\n    depends_on: [db]\n  db:\n    image: postgres:16\n    volumes: [db-data:/var/lib/postgresql/data]\nvolumes:\n  db-data:",
          }),
          "services:\n  web:\n    image: nginx:alpine\n    ports: [\"8080:80\"]",
          R("Docker Docs: Run a multi-container app with Compose", "https://docs.docker.com/learn/content/run-a-multi-container-app-with-compose/"),
          R("Network Direction: Learn Docker Compose", "https://www.youtube.com/watch?v=jTvUfTPVXsw"),
        ),
        G(
          S({
            overview:
              "Compose networking gives related containers a private way to discover and reach one another. Applications can use stable service names instead of hard-coding container IP addresses that may change when containers are recreated.",
            definition:
              "By default, Compose creates a project network and registers each service name in its internal DNS. Container-to-container traffic uses the destination container port; publishing a port is only needed when a client outside that network must connect.",
            exampleUsage:
              "Configure an API container to connect to PostgreSQL at host db and port 5432. Do not use localhost from inside the API container: localhost refers to that same API container, not the database.",
            diagramOrCode:
              "api container --postgres://db:5432/app--> db container\nhost browser --localhost:8080--> published web port\n\nDATABASE_URL=postgres://db:5432/app",
          }),
          "services:\n  api:\n    environment:\n      DATABASE_URL: postgres://db:5432/app\n  db:\n    image: postgres:16",
          R("Docker Docs: Networking in Compose", "https://docs.docker.com/compose/how-tos/networking/"),
          R("Docker Compose networking explained", "https://www.youtube.com/watch?v=mxoFU025Lco"),
        ),
        G(
          S({
            overview:
              "Applications need environment-specific settings such as database endpoints and feature flags. Separating configuration from source code makes one image usable in multiple environments, but secrets require additional care.",
            definition:
              "Compose can read a project .env file for variable interpolation and can set environment variables inside a service. These mechanisms are not secret stores: values can be exposed through configuration or process inspection. Compose secrets mount sensitive data into authorized services as files.",
            exampleUsage:
              "Keep a local .env file out of Git and use it for non-secret development configuration. For passwords or tokens, restrict access to a secret file or managed secret source and grant it only to the service that needs it.",
            diagramOrCode:
              "services:\n  api:\n    environment:\n      APP_ENV: production\n    secrets: [db_password]\nsecrets:\n  db_password:\n    file: ./db_password.txt\n\n# Add .env and db_password.txt to .gitignore",
          }),
          "services:\n  db:\n    image: postgres:16\n    secrets: [db_password]\nsecrets:\n  db_password:\n    file: ./db_password.txt",
          R("Docker Docs: Use secrets in Compose", "https://docs.docker.com/compose/how-tos/use-secrets/"),
          R("Docker Compose environment variables and secrets", "https://www.youtube.com/watch?v=JEbOSf0diD4"),
        ),
        G(
          S({
            overview:
              "Starting a process is not the same as becoming ready to serve requests. Healthchecks and explicit dependency conditions help a multi-service application avoid sending traffic to a database or API that is still initializing.",
            definition:
              "A healthcheck runs a test and reports a service as starting, healthy, or unhealthy. depends_on orders service startup, but by default it does not guarantee application readiness; service_healthy makes a dependent wait for the configured healthcheck to pass.",
            exampleUsage:
              "Configure PostgreSQL with a readiness check and make the API depend on the database's healthy state. The API should still handle later database interruptions because startup ordering does not guarantee ongoing availability.",
            diagramOrCode:
              "db starts → healthcheck passes → api starts\n\ndb:\n  healthcheck:\n    test: [\"CMD-SHELL\", \"pg_isready -U postgres\"]\napi:\n  depends_on:\n    db:\n      condition: service_healthy",
          }),
          "services:\n  api:\n    depends_on:\n      db:\n        condition: service_healthy\n  db:\n    healthcheck:\n      test: [\"CMD-SHELL\", \"pg_isready -U postgres\"]\n      interval: 5s",
          R("Docker Docs: Control startup order", "https://docs.docker.com/compose/how-tos/startup-order/"),
          R("Docker Compose healthchecks and startup order", "https://www.youtube.com/watch?v=sxAixIutpeo"),
        ),
        G(
          S({
            overview:
              "A reverse proxy gives clients one public entry point while keeping application services on an internal network. It can route requests to the correct backend and provide a central place for TLS termination, headers, and request limits.",
            definition:
              "A reverse proxy accepts requests on behalf of backend servers and forwards them according to rules such as hostname or URL path. NGINX is a web server that can act as a reverse proxy; a forward proxy, by contrast, acts on behalf of clients.",
            exampleUsage:
              "Route / to a frontend service and /api to an API service. Keep backend containers off public host ports and let the proxy reach them by their Compose service names.",
            diagramOrCode:
              "browser → NGINX → frontend:80\n                 └→ api:3000\n\nlocation /api/ {\n  proxy_pass http://api:3000/;\n}",
          }),
          "location /api/ {\n  proxy_pass http://api:3000/;\n}\nlocation / {\n  proxy_pass http://frontend:80/;\n}",
          R("F5: What is a reverse proxy?", "https://www.f5.com/glossary/reverse-proxy"),
          R("NGINX reverse proxy tutorial", "https://www.youtube.com/watch?v=NPGioL_T4uc"),
        ),
        G(
          S({
            overview:
              "The Twelve-Factor App is a set of practices for building services that are easier to deploy, scale, and operate across environments. Its guidance encourages reproducible builds, explicit configuration, stateless processes, and clear separation of responsibilities.",
            history:
              "The methodology was published by Heroku in 2011, drawing on practices observed in cloud-hosted applications. Its principles became a widely referenced framework for application delivery rather than a mandatory specification.",
            definition:
              "The twelve factors cover codebase, dependencies, configuration, backing services, build/release/run separation, processes, port binding, concurrency, disposability, development-production parity, logs, and administrative tasks.",
            exampleUsage:
              "Keep database URLs outside source code, declare dependencies in a manifest, write logs to standard output, and ensure a process can start or stop cleanly. These practices make it simpler to deploy the same application image in staging and production.",
            diagramOrCode:
              "source + dependencies → build artifact → release(config) → run(process)\n\nDATABASE_URL supplied by environment\nlogs → stdout/stderr → platform logging",
          }),
          "DATABASE_URL=postgres://db:5432/app\n# Keep environment-specific configuration outside the source code.",
          R("The Twelve-Factor App", "https://12factor.net/"),
          R("KodeKloud: The Twelve-Factor App", "https://www.youtube.com/watch?v=1OhmRmMsGdQ"),
        ),
      ],
      labs: [
        "Write a compose.yaml that runs NGINX + a simple API + PostgreSQL",
        "Make the API connect to the database by its service name, not localhost",
        "Move database credentials into a .env file and keep it out of Git",
        "Add a named volume so data survives docker compose down",
        "Configure NGINX as a reverse proxy: / → frontend, /api → backend",
        "Add a healthcheck and watch the status with docker compose ps",
      ],
      challenge:
        "Debug the broken compose file shared at the session (wrong ports, missing env vars, bad network) until the stack runs on your machine.",
      deliverable:
        "CampusBoard becomes frontend + API + database, started with a single docker compose up.",
      resources: [
        R("Docker Compose docs", "https://docs.docker.com/compose/"),
        R(
          "Awesome Compose examples",
          "https://github.com/docker/awesome-compose",
        ),
        R("The Twelve-Factor App", "https://12factor.net/"),
      ],
      quiz: [
        {
          q: "Inside a Compose network, how should the api service reach the db service?",
          o: [
            "localhost:5432",
            "db:5432",
            "127.0.0.1:5432",
            "Via the public IP",
          ],
          a: 1,
          e: "Compose registers each service name in an internal DNS.",
        },
        {
          q: "What does docker compose down -v also remove?",
          o: [
            "Images",
            "Named volumes, so the data is lost",
            "The compose.yaml file",
            "Nothing extra",
          ],
          a: 1,
          e: "Use -v carefully; it deletes the volumes declared in the file.",
        },
        {
          q: "Where should database passwords NOT be stored?",
          o: [
            "In a .env file that is git-ignored",
            "In a secret manager",
            "Committed in your Git repository",
            "In CI/CD secrets",
          ],
          a: 2,
          e: "Anything committed to Git should be treated as public.",
        },
        {
          q: "What does depends_on guarantee by default?",
          o: [
            "The dependency is fully ready",
            "Start order only",
            "Automatic retries",
            "Shared volumes",
          ],
          a: 1,
          e: "Use condition: service_healthy with a healthcheck to wait for readiness.",
        },
        {
          q: "What does a reverse proxy do?",
          o: [
            "Hides your IP from websites you visit",
            "Receives client requests and forwards them to backend services",
            "Encrypts your hard drive",
            "Replaces DNS",
          ],
          a: 1,
          e: "NGINX, Cloud Load Balancing and AWS ALB all act as reverse proxies.",
        },
      ],
    },
    {
      id: "w6",
      week: 6,
      date: "2026-11-12",
      tag: "Cloud",
      title: "Google Cloud I: Core Infrastructure",
      summary:
        "Your first steps on Google Cloud: projects, billing safety, IAM, virtual machines and storage.",
      objectives: [
        "Find your way around the Console, Cloud Shell and the gcloud CLI",
        "Explain regions, zones, projects and billing, and set budget alerts",
        "Apply IAM least privilege with roles and service accounts",
        "Run workloads on Compute Engine and store files in Cloud Storage",
      ],
      topics: [
        "Regions and zones; resource hierarchy (organization → folder → project)",
        "Billing accounts, free tier, credits, budgets and alerts",
        "Cloud Shell and gcloud: config, projects, compute, storage",
        "IAM: principals, roles, service accounts, least privilege",
        "Compute Engine: machine types, disks, SSH, firewall rules",
        "Cloud Storage: buckets, storage classes, public access",
      ],
      guides: [
        G(
          S({
            overview:
              "Google Cloud's resource hierarchy organizes ownership, access, billing, and policy across an organization. Geography is a separate concern: resources that run in a location are placed in regions and, for many services, individual zones within a region.",
            definition:
              "An organization can contain folders and projects; folders can contain nested folders and projects. A project is the main boundary for enabling services, managing many resources, and associating billing. A region is a geographic area, and a zone is an isolated deployment area within a region.",
            exampleUsage:
              "A team might use folders to separate development and production projects, apply organization policies at a parent level, and select a region close to users. Before creating a resource, check whether its location can later be changed and whether the service is regional or global.",
            diagramOrCode:
              "organization\n├── folder: production\n│   └── project: app-prod\n└── folder: development\n    └── project: app-dev\n\nregion → zone-a, zone-b, zone-c",
          }),
          "gcloud projects list\ngcloud config set project PROJECT_ID\ngcloud compute zones list",
          R("Google Cloud Docs: Resource hierarchy", "https://docs.cloud.google.com/resource-manager/docs/cloud-platform-resource-hierarchy"),
          R("Google Cloud projects, regions, and zones", "https://www.youtube.com/watch?v=l6ONLW1cbaE"),
        ),
        G(
          S({
            overview:
              "Cloud costs depend on which resources are provisioned, how long they run, their size, and how much data or traffic they use. Free tiers and credits can reduce eligible costs but have limits and may change, so cost controls should be set before experimentation.",
            definition:
              "A billing account pays for linked projects. A budget compares actual or forecast spending against a target and can notify selected contacts at configured thresholds. A budget is not a spending cap and does not automatically stop resources unless separate automation is configured.",
            exampleUsage:
              "Before creating a VM or database, link the project to the correct billing account, review free-tier eligibility, and create a small budget with early alert thresholds. Check billing reports regularly and delete unused resources rather than assuming an alert will shut them down.",
            diagramOrCode:
              "project usage → billing account → cost reports\n                         └→ budget thresholds → notifications\n\n# Treat budget alerts as warnings, not automatic limits.",
          }),
          "gcloud billing budgets list --billing-account=BILLING_ACCOUNT_ID",
          R("Google Cloud Docs: Create, edit, or delete budgets", "https://docs.cloud.google.com/billing/docs/how-to/budgets"),
          R("Google Cloud budgets and billing alerts", "https://www.youtube.com/watch?v=stnv4DabATI"),
        ),
        G(
          S({
            overview:
              "Cloud Shell gives you a browser-based command-line environment for managing Google Cloud without first installing the command-line tools locally. The gcloud CLI makes common cloud operations scriptable and repeatable.",
            definition:
              "Cloud Shell is an authenticated shell environment with the Google Cloud CLI and related utilities. gcloud configurations store settings such as the active account and project; commands can also accept explicit project, region, or zone flags.",
            exampleUsage:
              "At the beginning of a session, inspect the active configuration, confirm the project, and list the relevant resources. This prevents accidentally creating or changing infrastructure in the wrong project.",
            diagramOrCode:
              "Cloud Shell terminal → gcloud command → Google Cloud API\n\ngcloud config list\ngcloud config set project PROJECT_ID\ngcloud projects list",
          }),
          "gcloud config list\ngcloud config set project PROJECT_ID\ngcloud projects list",
          R("Google Cloud Docs: Cloud Shell", "https://docs.cloud.google.com/shell/docs"),
          R("Google Cloud Shell and gcloud walkthrough", "https://www.youtube.com/watch?v=sV6vL822dCg"),
        ),
        G(
          S({
            overview:
              "Identity and Access Management (IAM) determines who or what can perform actions on cloud resources. Correct IAM design enables collaboration and automation while limiting the damage that a compromised account or workload can cause.",
            definition:
              "A principal is a user, group, service account, or other identity. A role is a collection of permissions; an IAM policy binds a role to a principal on a resource. Policies can inherit through the resource hierarchy. A service account is an identity for a workload, not a human login.",
            exampleUsage:
              "Give an application service account only the Storage Object Viewer role on the bucket it needs, rather than broad project-wide editor access. Review who can impersonate that account and remove grants when the workload no longer needs them.",
            diagramOrCode:
              "principal + role(binding) → permissions on resource\n\nservice account: app@PROJECT_ID.iam.gserviceaccount.com\nrole: roles/storage.objectViewer",
          }),
          "gcloud projects add-iam-policy-binding PROJECT_ID \\\n  --member=\"serviceAccount:app@PROJECT_ID.iam.gserviceaccount.com\" \\\n  --role=\"roles/storage.objectViewer\"",
          R("Google Cloud Docs: IAM overview", "https://docs.cloud.google.com/iam/docs/overview"),
          R("Google Cloud IAM roles and service accounts", "https://www.youtube.com/watch?v=ShcfK_7xDkY"),
        ),
        G(
          S({
            overview:
              "Compute Engine runs virtual machines when an application needs operating-system control, custom software, or a workload that does not fit a managed runtime. The operator is responsible for selecting capacity and maintaining the guest operating system.",
            definition:
              "A VM is a Compute Engine instance with a machine type, boot image, disks, network interface, and metadata. Persistent disks retain data independently of the VM lifecycle. SSH provides administrative access, while firewall rules and IAM govern different parts of access control.",
            exampleUsage:
              "Select a machine type appropriate to the workload, attach a persistent disk if data must survive instance replacement, and allow SSH only from a trusted source or through an approved access path. Patch the guest OS and monitor CPU, memory, and disk usage.",
            diagramOrCode:
              "network/firewall → VM instance → boot disk + data disk\n\n gcloud compute instances list\n gcloud compute ssh VM_NAME --zone=ZONE",
          }),
          "gcloud compute instances list\ngcloud compute ssh VM_NAME --zone=ZONE",
          R("Google Cloud Docs: Compute Engine instances", "https://docs.cloud.google.com/compute/docs/instances"),
          R("Compute Engine VM instances explained", "https://www.youtube.com/watch?v=Qz3py82s10M"),
        ),
        G(
          S({
            overview:
              "Cloud Storage is object storage for files, backups, static assets, and data exchanged by services. It separates stored objects from the compute instances that use them, which can make data more durable and easier to share.",
            definition:
              "A bucket is a named container for objects. Objects have data and metadata; names that contain slashes are prefixes rather than traditional directories. Storage classes reflect access patterns and cost trade-offs. IAM and bucket settings control access, and public access should be enabled only for intentionally public content.",
            exampleUsage:
              "Create a bucket in an appropriate location, upload application assets, and grant only the service account that needs them access to read or write objects. Choose a storage class based on expected access frequency and retrieval needs, not just its headline storage price.",
            diagramOrCode:
              "application/service account → IAM-authorized bucket → objects\n\ngcloud storage buckets create gs://BUCKET_NAME --location=REGION\ngcloud storage ls gs://BUCKET_NAME",
          }),
          "gcloud storage buckets create gs://BUCKET_NAME --location=REGION\ngcloud storage ls gs://BUCKET_NAME",
          R("Google Cloud Docs: Storage classes", "https://docs.cloud.google.com/storage/docs/storage-classes"),
          R("Google Cloud Storage buckets and classes", "https://www.youtube.com/watch?v=7WX7hoA4-b4"),
        ),
      ],
      labs: [
        "Join the cluster's Google Cloud Skills Boost / Arcade cohort and finish your first lab",
        "Create a project and set a budget alert before creating anything else",
        "In Cloud Shell: gcloud config list, gcloud projects list, set a default region",
        "Create a service account that has only the Storage Object Viewer role",
        "Launch an e2-micro Compute Engine VM, SSH in and install NGINX and Docker",
        "Upload CampusBoard's files to a Cloud Storage bucket and serve them publicly",
      ],
      challenge:
        "Run CampusBoard's container on your VM, open it via the external IP, then restrict the firewall to ports 22 and 80 only.",
      deliverable:
        "CampusBoard is live on Google Cloud (VM or Cloud Storage) with the public URL in your README.",
      resources: [
        R("Google Cloud Skills Boost", "https://www.cloudskillsboost.google/"),
        R("Google Cloud Free Program", "https://cloud.google.com/free"),
        R("gcloud CLI overview", "https://cloud.google.com/sdk/gcloud"),
        R("IAM overview", "https://cloud.google.com/iam/docs/overview"),
        R(
          "Compute Engine documentation",
          "https://cloud.google.com/compute/docs",
        ),
      ],
      quiz: [
        {
          q: "What does the principle of least privilege mean?",
          o: [
            "Give everyone Owner so work isn't blocked",
            "Grant only the permissions needed for the task",
            "Use as few projects as possible",
            "Never use service accounts",
          ],
          a: 1,
          e: "Smaller permissions mean a smaller blast radius when something leaks.",
        },
        {
          q: "How do a region and a zone relate?",
          o: [
            "A zone contains several regions",
            "They are the same thing",
            "A zone is a deployment area within a region",
            "Regions are only for storage",
          ],
          a: 2,
          e: "For example, region us-central1 has zones us-central1-a, -b, -c and -f.",
        },
        {
          q: "What is a service account?",
          o: [
            "A billing account",
            "An identity used by apps and VMs rather than people",
            "A support plan",
            "An admin's personal account",
          ],
          a: 1,
          e: "Workloads authenticate as service accounts, with their own IAM roles.",
        },
        {
          q: "The first thing to do in a new project to avoid surprise bills:",
          o: [
            "Create a large VM to test",
            "Set a budget and alerts",
            "Enable every API",
            "Make all buckets public",
          ],
          a: 1,
          e: "Budgets don't stop spending automatically, but alerts tell you early.",
        },
        {
          q: "Which command sets the default project for gcloud?",
          o: [
            "gcloud project use ID",
            "gcloud config set project ID",
            "gcloud init --project",
            "gcloud set default ID",
          ],
          a: 1,
          e: "gcloud config set project PROJECT_ID.",
        },
      ],
    },
    {
      id: "w7",
      week: 7,
      date: "2026-11-19",
      tag: "Cloud",
      title: "Google Cloud II: Serverless, Data & the AWS Map",
      summary:
        "Ship containers without managing servers, use a managed database, watch it in production, and learn to read any cloud.",
      objectives: [
        "Deploy containers to Cloud Run and understand scaling to zero",
        "Use Cloud SQL as a managed PostgreSQL database",
        "Design a simple VPC with firewall rules",
        "Monitor uptime and read logs",
        "Translate every Google Cloud service you use to AWS and Azure",
      ],
      topics: [
        "Cloud Run: services, revisions, concurrency, scaling to zero",
        "Artifact Registry for container images",
        "Cloud SQL (PostgreSQL) and connecting to it securely",
        "VPC networks, subnets and firewall rules",
        "Cloud Logging, Cloud Monitoring, uptime checks and alerts",
        "Concept map: Compute Engine ↔ EC2, Cloud Storage ↔ S3, Cloud Run ↔ App Runner/Lambda, Cloud SQL ↔ RDS",
      ],
      guides: [
        G(
          S({
            overview:
              "Cloud Run is a managed platform for running containerized services without managing a VM cluster. It is useful for HTTP applications and event-driven workloads when teams want the platform to handle deployment, request routing, and instance scaling.",
            definition:
              "A Cloud Run service is a logical endpoint; each deployment creates an immutable revision with its own image and configuration. Concurrency is the number of requests one instance can handle at once. Autoscaling adjusts instances to demand and can scale to zero when no requests are being served, subject to configuration and workload type.",
            exampleUsage:
              "Build and test a container, deploy it to a service, then direct a small amount of traffic to the new revision before increasing traffic. Configure CPU, memory, concurrency, and minimum instances based on performance and cost requirements.",
            diagramOrCode:
              "HTTP request → Cloud Run service → revision → scaled container instances\n\n gcloud run deploy campusboard-api \\\n   --image=REGION-docker.pkg.dev/PROJECT/REPO/api:v1 \\\n   --region=REGION",
          }),
          "gcloud run deploy campusboard-api \\\n  --image=REGION-docker.pkg.dev/PROJECT/REPO/api:v1 \\\n  --region=REGION",
          R("Google Cloud Docs: Cloud Run instance autoscaling", "https://docs.cloud.google.com/run/docs/about-instance-autoscaling"),
          R("Google Cloud Tech: Cloud Run scalability", "https://www.youtube.com/watch?v=8YtsV8BNTqY"),
        ),
        G(
          S({
            overview:
              "Artifact Registry is a managed location for storing artifacts such as container images. It connects the build pipeline to deployment services while allowing repository access to be controlled through Google Cloud IAM.",
            definition:
              "A repository is a regional or multi-regional collection of artifacts. A Docker image reference includes the registry hostname, project, repository, image name, and tag or digest. Tags are convenient labels; a digest identifies exact content.",
            exampleUsage:
              "After tests pass, configure Docker authentication for the repository's region, tag the built image with a release identifier, and push it. Grant the deployment identity read access to the repository and avoid granting broad permissions to the whole project.",
            diagramOrCode:
              "build → Artifact Registry repository → Cloud Run deployment\n\ngcloud auth configure-docker REGION-docker.pkg.dev\ndocker push REGION-docker.pkg.dev/PROJECT/REPO/api:v1",
          }),
          "gcloud auth configure-docker REGION-docker.pkg.dev\ndocker push REGION-docker.pkg.dev/PROJECT/REPO/api:v1",
          R("Google Cloud Docs: Push and pull Docker images", "https://cloud.google.com/artifact-registry/docs/docker/pushing-and-pulling"),
          R("Artifact Registry Docker repository tutorial", "https://www.youtube.com/watch?v=8BUSxgrOFRY"),
        ),
        G(
          S({
            overview:
              "Cloud SQL runs managed relational databases so teams can use PostgreSQL without operating the database server and its underlying infrastructure themselves. The application still needs sound schema design, backups, access control, and connection management.",
            definition:
              "A Cloud SQL instance hosts a database engine and data. Applications connect through a configured network path, connector, or Cloud SQL Auth Proxy; authentication to Google Cloud and database-user authentication are distinct layers that both need appropriate controls.",
            exampleUsage:
              "For a Cloud Run API, configure a supported connector or private network path, store database credentials securely, and grant the runtime identity only the permissions it needs. Use connection pooling or limits appropriate to the database's connection capacity.",
            diagramOrCode:
              "Cloud Run service → authenticated connector/proxy → Cloud SQL PostgreSQL\n\n gcloud sql instances describe INSTANCE_NAME\n # Prefer a connector or private IP path over opening the database broadly.",
          }),
          "gcloud sql instances describe INSTANCE_NAME\ngcloud sql connect INSTANCE_NAME --user=postgres",
          R("Google Cloud Docs: Cloud SQL connection options", "https://docs.cloud.google.com/sql/docs/postgres/connection-options"),
          R("Cloud SQL for PostgreSQL and secure connections", "https://www.youtube.com/watch?v=VidHTzVSE34"),
        ),
        G(
          S({
            overview:
              "A Virtual Private Cloud (VPC) provides network connectivity and segmentation for cloud resources. Subnets, routes, and firewall rules determine where traffic can travel and which workloads can communicate.",
            definition:
              "Google Cloud VPC networks are global resources; their subnets are regional and allocate IP ranges to resources. Firewall rules allow or deny traffic based on direction, source or destination, protocol, port, and target. Routes determine the next hop for packets.",
            exampleUsage:
              "Create a subnet in the region where the workload runs and allow only required inbound traffic, such as HTTPS to a public service or administrative access from a trusted range. Review both ingress and egress paths when troubleshooting connectivity.",
            diagramOrCode:
              "Internet → ingress firewall → subnet → VM/service\nVPC network (global)\n└── regional subnet: 10.10.0.0/24\n    └── workload addresses",
          }),
          "gcloud compute networks list\ngcloud compute networks subnets list --network=default",
          R("Google Cloud Docs: VPC networks", "https://docs.cloud.google.com/vpc/docs/vpc"),
          R("Google Cloud VPC networks and firewall rules", "https://www.youtube.com/watch?v=JC0bdileEWY"),
        ),
        G(
          S({
            overview:
              "Observability helps operators understand whether a service is healthy and why it is failing. Logs show discrete events and diagnostic context; metrics show numeric measurements over time; uptime checks test whether an endpoint responds from configured locations.",
            definition:
              "Cloud Logging ingests, stores, and queries log entries. Cloud Monitoring collects metrics and supports dashboards, alerting policies, and uptime checks. An alert policy evaluates a condition and sends notifications through configured channels; an alert is not a substitute for investigating the underlying cause.",
            exampleUsage:
              "For a deployed API, query recent request or error logs, graph request latency and error rates, and set an alert for a sustained failure condition. Add an uptime check for the public URL and test the notification path before relying on it.",
            diagramOrCode:
              "request → service → logs + metrics\nuptime probe → endpoint\nmetric/log condition → alert policy → responder\n\ngcloud logging read 'resource.type=\"cloud_run_revision\"' --limit=10",
          }),
          "gcloud logging read 'resource.type=\"cloud_run_revision\"' --limit=10",
          R("Google Cloud Docs: Cloud Monitoring overview", "https://docs.cloud.google.com/monitoring/docs/monitoring-overview"),
          R("Google Cloud Monitoring: Metrics, logs, and alerts", "https://www.youtube.com/watch?v=K_2pRyGXYHA"),
        ),
        G(
          S({
            overview:
              "Mapping services across cloud providers helps teams transfer concepts and plan migrations, but product names rarely imply exact equivalence. Compare the workload, operational model, networking, scaling, security, and pricing rather than matching names alone.",
            definition:
              "A service map lists products that can solve similar problems: virtual machines, object storage, managed containers, or relational databases. The mapping is an architectural starting point, not a promise of identical features, limits, APIs, or responsibility boundaries.",
            exampleUsage:
              "For each application component, record its purpose and requirements, then compare candidate services across providers. A VM workload may map naturally to another VM service; a request-driven serverless service may have several possible counterparts with different runtime and scaling behavior.",
            diagramOrCode:
              "Compute Engine ↔ EC2\nCloud Storage ↔ S3\nCloud Run ↔ App Runner / selected Lambda patterns\nCloud SQL ↔ RDS\n\nCompare: workload, network, IAM, scaling, cost, operations.",
          }),
          "Compute Engine ↔ EC2\nCloud Storage ↔ S3\nCloud Run ↔ App Runner\nCloud SQL ↔ RDS",
          R("Google Cloud: Compare AWS, Azure, and Google Cloud services", "https://docs.cloud.google.com/docs/get-started/aws-azure-gcp-service-comparison"),
          R("Google Cloud services compared with AWS and Azure", "https://www.youtube.com/watch?v=hI8PVJBpHTY"),
        ),
      ],
      labs: [
        "Push your API image to Artifact Registry",
        "Deploy the API to Cloud Run and get a public HTTPS URL",
        "Create a Cloud SQL PostgreSQL instance (smallest tier) and connect the API to it",
        "Create a custom VPC with one subnet and a firewall rule allowing only HTTP and SSH",
        "Add an uptime check with an email alert for your Cloud Run URL",
        "Fill in the Google Cloud ↔ AWS ↔ Azure map for every service CampusBoard uses",
        "Clean up: delete Cloud SQL and unused VMs to protect your credits",
      ],
      challenge:
        "AWS mirror: on the AWS Free Tier, host CampusBoard with an EC2 instance or an S3 bucket, and write down 5 differences you noticed.",
      deliverable:
        "CampusBoard's API runs on Cloud Run backed by Cloud SQL, and the README has an architecture diagram plus the AWS mapping.",
      resources: [
        R(
          "Cloud Run quickstarts",
          "https://cloud.google.com/run/docs/quickstarts",
        ),
        R(
          "Cloud SQL for PostgreSQL",
          "https://cloud.google.com/sql/docs/postgres",
        ),
        R(
          "Compare AWS and Azure services to Google Cloud",
          "https://cloud.google.com/docs/get-started/aws-azure-gcp-service-comparison",
        ),
        R("AWS Free Tier", "https://aws.amazon.com/free/"),
      ],
      quiz: [
        {
          q: "When a Cloud Run service gets no traffic it can…",
          o: [
            "Scale to zero, so you pay for nothing",
            "Keep 10 instances running",
            "Delete itself",
            "Switch to a VM",
          ],
          a: 0,
          e: "Request-based billing plus scale-to-zero makes Cloud Run cheap for student projects.",
        },
        {
          q: "What is the AWS equivalent of Cloud Storage?",
          o: ["EBS", "S3", "RDS", "EC2"],
          a: 1,
          e: "Object storage: Cloud Storage ↔ S3 ↔ Azure Blob Storage.",
        },
        {
          q: "What is the AWS equivalent of Cloud SQL?",
          o: ["DynamoDB", "Redshift", "RDS", "Lambda"],
          a: 2,
          e: "Managed relational databases: Cloud SQL ↔ RDS ↔ Azure SQL.",
        },
        {
          q: "Where do you store container images on Google Cloud?",
          o: [
            "Cloud Storage only",
            "Artifact Registry",
            "Cloud SQL",
            "BigQuery",
          ],
          a: 1,
          e: "Artifact Registry stores Docker images and language packages.",
        },
        {
          q: "What does an uptime check do?",
          o: [
            "Speeds up your app",
            "Probes your endpoint regularly and alerts when it fails",
            "Counts users",
            "Restarts VMs every hour",
          ],
          a: 1,
          e: "You find out about downtime before your users tell you.",
        },
      ],
    },
    {
      id: "w8",
      week: 8,
      date: "2026-11-26",
      tag: "Automation",
      title: "Automation: CI/CD & Infrastructure as Code",
      summary:
        "Every push builds, tests and deploys itself, and your cloud setup lives in code you can recreate with one command.",
      objectives: [
        "Explain continuous integration and continuous delivery/deployment",
        "Write GitHub Actions workflows with jobs, steps and secrets",
        "Build, push and deploy a container automatically",
        "Describe infrastructure in Terraform and use init, plan, apply and destroy",
      ],
      topics: [
        "CI/CD concepts: pipelines, stages and quality gates",
        "GitHub Actions: workflows, triggers, jobs, steps, runners, secrets",
        "Pipeline: build → test → push image → deploy",
        "Authenticating to Google Cloud from CI (keys vs Workload Identity Federation)",
        "Infrastructure as Code and why it matters",
        "Terraform: providers, resources, variables, outputs, state",
      ],
      guides: [
        G(
          S({
            overview:
              "CI/CD automates the path from a code change to a tested release. It shortens feedback cycles, makes releases repeatable, and helps a team find defects before they reach users, but automation is only as reliable as its tests and safeguards.",
            history:
              "Continuous integration became prominent in extreme programming and other iterative development practices, where developers integrate small changes frequently. Continuous delivery and deployment extended automation into the release process as teams adopted modern DevOps workflows.",
            definition:
              "Continuous integration (CI) frequently builds and tests shared changes. Continuous delivery keeps changes ready to release, usually with a human approval step; continuous deployment automatically releases every change that passes required checks. A pipeline is the sequence of stages and quality gates that implements this workflow.",
            exampleUsage:
              "On each pull request, run linting and tests. After a merge, build one immutable image, scan or verify it, and deploy only if the required checks pass. Keep approvals or staged rollout controls where a person must make a release decision.",
            diagramOrCode:
              "commit → lint → test → build → quality gate → deploy\nCI checks changes; CD automates release readiness or release itself.",
          }),
          "push code → lint and test → build image → deploy only if checks pass",
          R("GitHub Docs: Continuous integration", "https://docs.github.com/en/actions/get-started/continuous-integration"),
          R("TechWorld with Nana: Continuous integration tutorial", "https://www.youtube.com/watch?v=MIWH2CpVyXs"),
        ),
        G(
          S({
            overview:
              "GitHub Actions runs automation in response to repository activity, schedules, or manual requests. Workflows can test code, publish artifacts, create releases, and deploy services without requiring a separate CI server.",
            definition:
              "A workflow is a YAML file under .github/workflows. Events trigger workflows; jobs run on GitHub-hosted or self-hosted runners; steps execute shell commands or reusable actions. Secrets store sensitive values, while permissions should be limited to the capabilities the workflow requires.",
            exampleUsage:
              "Run tests for both pushes and pull requests. Make the workflow fail when a test fails, and require its status check before merging. Keep deployment credentials out of source files and restrict write permissions to jobs that need them.",
            diagramOrCode:
              "event → workflow → job on runner → steps/actions → result\n\nname: test\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm test",
          }),
          "name: test\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm test",
          R("GitHub Docs: Understanding GitHub Actions", "https://docs.github.com/en/actions/get-started/understand-github-actions"),
          R("GitHub Actions: Workflows, triggers, jobs, and secrets", "https://www.youtube.com/watch?v=H0deZkuVEnc"),
        ),
        G(
          S({
            overview:
              "A container pipeline turns source changes into a deployable artifact and promotes it through checks and environments. Using the same tested image for publication and deployment reduces the risk that production runs different code from what CI validated.",
            definition:
              "Build creates an image from source; test checks its behavior; push publishes it to a registry; deploy updates the runtime to use it. Quality gates, immutable identifiers, environment approvals, and rollback plans help control each transition.",
            exampleUsage:
              "Build once after a commit, run tests against that artifact, tag it with the commit SHA, push it only after tests pass, and deploy that exact tag or digest. Avoid rebuilding independently in the deployment stage because the resulting artifact may differ.",
            diagramOrCode:
              "source → build image → test image → push image → deploy same image\n\ndocker build -t \"$IMAGE\" .\ndocker run --rm \"$IMAGE\" npm test\ndocker push \"$IMAGE\"",
          }),
          "docker build -t \"$IMAGE\" .\ndocker run --rm \"$IMAGE\" npm test\ndocker push \"$IMAGE\"",
          R("Docker Docs: Build and push images with GitHub Actions", "https://docs.docker.com/build/ci/github-actions/"),
          R("Build and push a Docker image with GitHub Actions", "https://www.youtube.com/watch?v=GHSu_rJCCT0"),
        ),
        G(
          S({
            overview:
              "A CI workflow needs an identity to deploy to Google Cloud, but a long-lived private key stored in a repository creates a durable credential that can be copied or leaked. Workload Identity Federation offers a short-lived, trust-based alternative.",
            definition:
              "A workload identity pool and provider accept identities from an external identity provider, such as GitHub's OIDC issuer. Google Cloud validates the token and can issue short-lived credentials or allow impersonation of a service account. Attribute conditions and IAM bindings define which workflows are trusted.",
            exampleUsage:
              "Configure a provider to trust only the expected repository and branch, then grant the deployment workflow access to a narrowly permissioned service account. The workflow requests a short-lived token at runtime instead of reading a JSON key from secrets.",
            diagramOrCode:
              "GitHub Actions OIDC token → identity pool/provider → short-lived Google credentials → deploy\n\n# Restrict the trust condition to the intended repository/ref.",
          }),
          "gcloud iam workload-identity-pools providers list \\\n  --workload-identity-pool=POOL_ID \\\n  --location=global",
          R("Google Cloud Docs: Workload Identity Federation for deployment pipelines", "https://docs.cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines"),
          R("GitHub Actions and Workload Identity Federation", "https://www.youtube.com/watch?v=AvRHU-P5Cdg"),
        ),
        G(
          S({
            overview:
              "Infrastructure as Code (IaC) treats cloud resources as maintainable project configuration rather than undocumented console state. It supports repeatable environments, peer review, automation, and recovery when infrastructure must be recreated.",
            definition:
              "IaC uses machine-readable files and tools to describe infrastructure or the steps to configure it. Declarative tools describe the desired end state; imperative tools describe actions. A plan or preview helps reveal the intended changes before they are applied.",
            exampleUsage:
              "Store a bucket or network definition beside application code, review changes through a pull request, and apply them through a controlled pipeline. Keep secrets out of the configuration and protect any state or credentials the tool uses.",
            diagramOrCode:
              "configuration in Git → review/plan → apply → cloud resources\n\nterraform plan\n# Inspect the proposed changes before applying.",
          }),
          "terraform plan\n# Review the proposed infrastructure changes before applying them.",
          R("HashiCorp: What is Infrastructure as Code?", "https://developer.hashicorp.com/terraform/tutorials/aws-get-started/infrastructure-as-code"),
          R("Infrastructure as Code explained", "https://www.youtube.com/watch?v=IvY_o23y1zs"),
        ),
        G(
          S({
            overview:
              "Terraform lets teams define and manage infrastructure through configuration, then review a proposed change before applying it. Its repeatable workflow is useful for cloud resources, but state and credentials must be handled as important operational data.",
            definition:
              "A provider implements Terraform's interaction with an API. Resources represent objects Terraform manages; variables parameterize configuration; outputs expose selected results. State maps configuration to real objects and records attributes needed to plan future changes.",
            exampleUsage:
              "Initialize a project to install providers, write resources and variables, inspect a plan, apply the intended change, and read outputs. Store shared state in a suitable remote backend with access controls and locking rather than relying on one developer's local state file.",
            diagramOrCode:
              "main.tf + provider → terraform plan → review → terraform apply\n                               ↓\n                         state tracks resources\n\nterraform init\nterraform plan\nterraform apply\nterraform output",
          }),
          "terraform init\nterraform plan\nterraform apply\nterraform output",
          R("HashiCorp: Build infrastructure with Terraform", "https://developer.hashicorp.com/terraform/tutorials/aws-get-started"),
          R("Terraform providers, resources, variables, and state", "https://www.youtube.com/watch?v=Es9qhcnVXc4"),
        ),
      ],
      labs: [
        "Create a workflow that lints and tests your code on every push",
        "Add a job that builds your Docker image and pushes it to Artifact Registry",
        "Deploy to Cloud Run automatically from GitHub Actions using repository secrets",
        "Install Terraform and write a main.tf that creates a Cloud Storage bucket",
        "Run terraform init, plan and apply, then destroy, and read the state file",
        "Add a workflow status badge to your README",
      ],
      challenge:
        "Use Terraform to create Module 6's VM and firewall rule with one terraform apply, using variables for the region and machine type.",
      deliverable:
        "Every push to main redeploys CampusBoard automatically, with no manual steps.",
      resources: [
        R("GitHub Actions documentation", "https://docs.github.com/en/actions"),
        R(
          "Deploying to Cloud Run from GitHub Actions",
          "https://github.com/google-github-actions/deploy-cloudrun",
        ),
        R(
          "Terraform: Get started with Google Cloud",
          "https://developer.hashicorp.com/terraform/tutorials/gcp-get-started",
        ),
        R(
          "Terraform: Get started with AWS",
          "https://developer.hashicorp.com/terraform/tutorials/aws-get-started",
        ),
      ],
      quiz: [
        {
          q: "What does CI stand for?",
          o: [
            "Cloud Infrastructure",
            "Continuous Integration",
            "Container Image",
            "Code Inspection",
          ],
          a: 1,
          e: "Every change is automatically built and tested when it's merged.",
        },
        {
          q: "Where do GitHub Actions workflow files live?",
          o: [".github/workflows/", "/workflows", ".actions/", "ci/github.yml"],
          a: 0,
          e: "Any .yml file in .github/workflows/ is picked up.",
        },
        {
          q: "How should a workflow get Google Cloud credentials?",
          o: [
            "Hard-code the key in the YAML",
            "Repository secrets or Workload Identity Federation",
            "Put it in the README",
            "Email it to the team",
          ],
          a: 1,
          e: "Workload Identity Federation avoids long-lived keys entirely.",
        },
        {
          q: "What does terraform plan do?",
          o: [
            "Creates resources",
            "Shows the changes Terraform would make without making them",
            "Deletes the state",
            "Installs Terraform",
          ],
          a: 1,
          e: "Always read the plan before apply.",
        },
        {
          q: "What is the Terraform state file?",
          o: [
            "A log of your terminal",
            "The record mapping your config to real cloud resources",
            "A backup of your code",
            "Your cloud password",
          ],
          a: 1,
          e: "Protect it; in teams, keep it in a remote backend like a GCS bucket.",
        },
      ],
    },
    {
      id: "w9",
      week: 9,
      date: "2026-12-03",
      tag: "Career",
      title: "Capstone Sprint & Career Launch",
      summary:
        "Teams ship a real project end to end, and everyone turns their work into a portfolio, CV and next-step plan.",
      objectives: [
        "Deliver a team project using issues, PRs and reviews",
        "Draw and explain a cloud architecture",
        "Present your skills through a portfolio, CV and LinkedIn",
        "Choose your next certification and learning path",
      ],
      topics: [
        "Team roles and workflow on GitHub Projects",
        "Architecture diagrams and writing an excellent README",
        "Portfolio, CV and LinkedIn for cloud and DevOps roles",
        "Certifications: Cloud Digital Leader, Associate Cloud Engineer, AWS Cloud Practitioner",
        "Interview basics: Linux, networking, Git and Docker questions; the STAR method",
      ],
      guides: [
        G(
          S({
            overview:
              "A capstone team needs a shared view of what is planned, in progress, blocked, and complete. GitHub Projects keeps this planning connected to the issues and pull requests where implementation and review happen.",
            definition:
              "GitHub Projects is a planning and tracking tool with table, board, and roadmap layouts. Items can be issues, pull requests, or draft tasks; fields such as status, priority, iteration, and assignee help the team organize and filter work.",
            exampleUsage:
              "Create a project for the capstone, agree on a small set of workflow states, and make each task actionable with an owner and acceptance criteria. Review the board in team check-ins, move blocked work visibly, and link completed tasks to their pull requests.",
            diagramOrCode:
              "Backlog → Ready → In progress → Review → Done\n               ↓\n             Blocked\n\nIssue ↔ pull request ↔ project status",
          }),
          "gh project create --owner MY_ORG --title \"CampusBoard\"\ngh issue create --title \"Add health check\" --body \"Expose an API readiness endpoint.\"",
          R("GitHub Docs: About Projects", "https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects"),
          R("Teach Axis: Managing GitHub Projects", "https://www.youtube.com/watch?v=46hpCU5p4wE"),
        ),
        G(
          S({
            overview:
              "A good architecture diagram lets a reader understand a system before opening its source code. A good README then explains what the project does, how its components fit together, and how another person can run or contribute to it.",
            definition:
              "An architecture diagram is a visual model of important components, boundaries, dependencies, and flows; its detail should match the audience and question. A README is the repository's entry point, typically covering purpose, prerequisites, setup, usage, configuration, testing, deployment, and contribution guidance.",
            exampleUsage:
              "For a capstone, show users reaching a public service, the service calling a database, and the pipeline deploying the service. In the README, label the diagram, link the live demo and source, list setup commands, and explain where configuration comes from.",
            diagramOrCode:
              "User → Cloud Run service → Cloud SQL\n          ↑\nGitHub Actions → Artifact Registry\n\nUse arrows to show direction; label external services and trust boundaries.",
          }),
          "## Architecture\n```mermaid\ngraph LR\n  User --> CloudRun[Cloud Run]\n  CloudRun --> CloudSQL[(Cloud SQL)]\n```",
          R("GitHub Docs: About READMEs", "https://docs.github.com/en/get-started/writing-on-github/about-readmes"),
          R("Architecture diagrams explained", "https://www.youtube.com/watch?v=l1q55363yG4"),
        ),
        G(
          S({
            overview:
              "A portfolio, CV, and LinkedIn profile should tell a consistent story about the work you can do. For an early-career cloud or DevOps role, concrete project evidence is more useful than an unsupported list of tools.",
            definition:
              "A portfolio is a curated set of project artifacts such as source code, a live demo, diagrams, and technical write-ups. A CV summarizes relevant experience and skills for a role; LinkedIn is a professional profile and networking surface that can point to the same evidence.",
            exampleUsage:
              "Feature one capstone with a concise problem statement, your personal contribution, architecture, deployment link, CI workflow, and lessons learned. On a CV, describe the work with an action and verifiable result; keep dates, tools, and claims consistent across platforms.",
            diagramOrCode:
              "Project entry:\n- Problem and users\n- Your contribution\n- Architecture + repository\n- Live demo + deployment\n- Tests, automation, and results",
          }),
          "Project bullet: Built and deployed [service] with [tools]; document the live demo, source code, architecture, and your specific contribution.",
          R("GitHub Docs: Managing your profile README", "https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme"),
          R("Cloud and DevOps engineer resume walkthrough", "https://www.youtube.com/watch?v=gl6-u5MrRaM"),
        ),
        G(
          S({
            overview:
              "Credentials can provide a structured learning target and a way to communicate validated skills, but they complement rather than replace practical experience. Select one based on the work you want to do and the skills you already have.",
            definition:
              "Cloud Digital Leader is a foundational Google Cloud certification; Associate Cloud Engineer focuses on deploying and maintaining Google Cloud projects; AWS Certified Cloud Practitioner is a foundational AWS credential. Certifications generally require passing an exam, while skill badges usually recognize hands-on learning activities; each issuer defines its own rules.",
            exampleUsage:
              "Compare the current exam guides and prerequisites, identify unfamiliar domains, and build a study plan that includes hands-on labs. Do not book an exam based only on a job title or a video recommendation; verify current objectives, cost, and renewal rules with the issuer.",
            diagramOrCode:
              "target role → required skills → credential/exam guide → study + labs → exam → maintain/renew",
          }),
          "Choose one target credential, list its exam domains, then schedule weekly study and lab sessions before booking the exam.",
          R("Google Cloud: Certification options", "https://cloud.google.com/learn/certification"),
          R("Google Cloud Digital Leader study plan and exam tips", "https://www.youtube.com/watch?v=CeTv9uoc3NI"),
        ),
        G(
          S({
            overview:
              "Technical interviews assess how you reason, communicate, and apply fundamentals—not just whether you can recite commands. Practice explaining assumptions, troubleshooting methodically, and connecting a technical choice to its trade-offs.",
            definition:
              "Linux, networking, Git, and Docker questions test practical foundations such as processes, DNS, version control, and container behavior. STAR is a structure for behavioral examples: Situation gives context, Task states your responsibility, Action explains what you did, and Result describes the outcome.",
            exampleUsage:
              "For a deployment failure, explain how you checked service status and logs, confirmed network and configuration assumptions, identified the failing change, and chose a rollback or fix. For a behavioral question, use a real team example and be specific about your own actions.",
            diagramOrCode:
              "STAR: Situation → Task → Action → Result\nTroubleshooting: observe → form a hypothesis → test → explain outcome",
          }),
          "Situation: our deployment failed. Task: restore service. Action: checked logs and rolled back. Result: service recovered and we added a regression test.",
          R("The Muse: How to use the STAR interview method", "https://www.themuse.com/advice/star-interview-method"),
          R("STAR method interview answer with examples", "https://www.youtube.com/watch?v=dRqN4BuhCHU"),
        ),
      ],
      labs: [
        "Form a team of 4–6, pick a capstone idea and set up a GitHub Project board",
        "Draw your architecture diagram (draw.io or Excalidraw)",
        "Containerize every service and deploy to Cloud Run",
        "Wire up CI/CD so main deploys automatically",
        "Update your CV and LinkedIn with your CampusBoard and capstone links",
        "Pick a career track on this site and set your next certification target",
      ],
      challenge:
        "Mock interview: in pairs, ask each other 5 questions from the Interview bank on the Practice page, under 2 minutes per answer.",
      deliverable:
        "Capstone deployed publicly with a README, architecture diagram and CI/CD badge.",
      resources: [
        R("roadmap.sh: DevOps", "https://roadmap.sh/devops"),
        R(
          "Google Cloud certifications",
          "https://cloud.google.com/learn/certification",
        ),
        R(
          "AWS Certified Cloud Practitioner",
          "https://aws.amazon.com/certification/certified-cloud-practitioner/",
        ),
        R("Excalidraw", "https://excalidraw.com/"),
      ],
      quiz: [
        {
          q: "What is the strongest evidence of your skills for a recruiter?",
          o: [
            "A list of tools on your CV",
            "A public repo with a working live link, README and clean history",
            "A screenshot of a course",
            "The number of GitHub followers",
          ],
          a: 1,
          e: "Show, don't tell: something they can open and click.",
        },
        {
          q: "Which Google certification covers cloud concepts for beginners and non-engineers?",
          o: [
            "Professional Cloud Architect",
            "Cloud Digital Leader",
            "Professional Data Engineer",
            "Associate Cloud Engineer",
          ],
          a: 1,
          e: "Cloud Digital Leader is foundational; Associate Cloud Engineer is the hands-on next step.",
        },
        {
          q: "Which Google certification is the hands-on, engineer-level first step?",
          o: [
            "Associate Cloud Engineer",
            "Cloud Digital Leader",
            "Professional Cloud DevOps Engineer",
            "Professional Cloud Security Engineer",
          ],
          a: 0,
          e: "ACE tests deploying and operating workloads on Google Cloud.",
        },
        {
          q: "STAR in interviews stands for…",
          o: [
            "Skills, Tools, Achievements, Results",
            "Situation, Task, Action, Result",
            "Start, Test, Apply, Review",
            "Strategy, Team, Action, Review",
          ],
          a: 1,
          e: "Use it for 'tell me about a time when…' questions.",
        },
        {
          q: "A great project README includes…",
          o: [
            "Only the project name",
            "What it is, the architecture, how to run and deploy it, and a live link",
            "Your exam results",
            "Only screenshots",
          ],
          a: 1,
          e: "Write it for a stranger who has 60 seconds.",
        },
      ],
    },
    {
      id: "w10",
      week: 10,
      date: "2026-12-10",
      tag: "Career",
      title: "Demo Day & Graduation",
      summary:
        "Teams present what they built, we celebrate, and everyone leaves with a plan for the break and beyond.",
      objectives: [
        "Present a technical project clearly in 7 minutes",
        "Answer questions about your architecture and trade-offs",
        "Reflect on the semester and set your next goal",
      ],
      topics: [
        "Demo format: 7-minute demo + 3 minutes of Q&A per team",
        "Judging rubric: working deployment, architecture, automation, documentation, teamwork",
        "Certificates, badges and recognition",
        "Holiday learning plan and next semester's advanced track",
      ],
      guides: [
        G(
          S({
            overview:
              "A seven-minute demo should make the project's value visible quickly and leave enough time for the audience to ask questions. Rehearsing the story and the live steps helps teams avoid spending the presentation on setup, navigation, or unexpected errors.",
            definition:
              "A demo is a focused walkthrough of a working product or technical result. It differs from a slide-only presentation by showing evidence in the system itself; Q&A gives the team a chance to clarify decisions, constraints, and trade-offs.",
            exampleUsage:
              "Open with the user problem, show the deployed flow, explain the architecture and one important implementation choice, then summarize automation and lessons. Prepare a fallback recording or screenshots in case the network or live environment fails, while being transparent if using them.",
            diagramOrCode:
              "7 minutes: problem → architecture → live demo → automation → lessons\n3 minutes: questions and trade-offs",
          }),
          "0:00 problem\n1:00 architecture\n2:00 live deployment\n5:30 automation and lessons\n6:30 conclusion\n7:00 Q&A",
          R("Toastmasters: Public speaking tips", "https://www.toastmasters.org/resources/public-speaking-tips"),
          R("Developing and giving technical presentations", "https://www.youtube.com/watch?v=QLbZrn5RCIQ"),
        ),
        G(
          S({
            overview:
              "A judging rubric communicates what reviewers will assess and helps teams focus preparation on observable evidence. A strong demo connects each claim to something the audience can see: a running deployment, a clear design, automated checks, usable documentation, or shared team ownership.",
            definition:
              "A rubric is a set of criteria used to evaluate work consistently. The course criteria cover working deployment, architecture, automation, documentation, and teamwork; an example self-score is a preparation aid and should not be mistaken for an official scoring scale unless the organizers publish one.",
            exampleUsage:
              "Before demo day, ask a teammate to check whether the deployment works from the public URL, the diagram matches the deployed system, CI can be demonstrated, the README supports setup, and each person can explain their contribution. Record evidence and fix gaps rather than inflating a score.",
            diagramOrCode:
              "criterion → evidence\nworking deployment → tested public URL\narchitecture → current diagram\nautomation → successful CI run\ndocumentation → reproducible setup\nteamwork → clear individual contributions",
          }),
          "Self-check each criterion from 0–2: deployment works; diagram explains the design; pipeline runs; README is usable; each teammate can explain their contribution.",
          R("Google Cloud: Well-Architected Framework", "https://cloud.google.com/architecture/framework"),
          R("Example capstone project demonstration", "https://www.youtube.com/watch?v=H4pCKZaqN2I"),
        ),
        G(
          S({
            overview:
              "Certificates, skill badges, and professional certifications are different kinds of recognition. Understanding what each represents helps learners choose credible goals and helps employers interpret the evidence accurately.",
            definition:
              "A certification usually validates knowledge against an exam or formal assessment. A skill badge commonly recognizes completion of a defined hands-on learning path; a course certificate records completion of a course. Requirements, verification, expiration, and renewal vary by issuer.",
            exampleUsage:
              "When adding a credential to a portfolio, use its official name, issuer, completion or award date, and verification link. Explain whether it was an exam-based certification or a learning badge, and never present a course completion as a professional certification.",
            diagramOrCode:
              "course completion → certificate\nhands-on labs → skill badge\nproctored assessment → certification\n\nList issuer + credential name + date + verification URL.",
          }),
          "Add the earned badge URL to your portfolio README under \"Credentials\" and include the issuing platform and completion date.",
          R("Google Skills: Credentials and skill badges", "https://www.skills.google/"),
          R("The Tech BlackBoard: Google Cloud certifications and skill badges", "https://www.youtube.com/watch?v=ZmPaDNm_4Sc"),
        ),
        G(
          S({
            overview:
              "A break between semesters is useful for consolidating fundamentals and exploring one deeper area, but a plan should remain realistic and leave room for rest. Small finished projects usually demonstrate learning better than a long list of unwatched courses.",
            definition:
              "A learning plan states a goal, current skill gap, resources, practice schedule, deliverable, and review date. An advanced track might focus on areas such as Kubernetes, reliability engineering, security, or deeper cloud architecture, depending on the learner's interests and prerequisites.",
            exampleUsage:
              "Choose one outcome, such as deploying a small service with a monitored CI pipeline. Set weekly milestones for study, implementation, testing, and documentation; at the end, review what worked and select the next skill based on evidence from the project.",
            diagramOrCode:
              "goal → weekly study + hands-on practice → small project → review → next goal\n\nWeeks 1–2: learn\nWeeks 3–4: build\nWeek 5: document and share\nWeek 6: reflect and plan",
          }),
          "Weeks 1–2: study one topic; weeks 3–4: build a small project; week 5: publish it; week 6: review gaps and choose the next goal.",
          R("roadmap.sh: DevOps roadmap", "https://roadmap.sh/devops"),
          R("Uplatz: DevOps and platform engineering roadmap", "https://www.youtube.com/watch?v=yshKF46gAus"),
        ),
      ],
      labs: [
        "Rehearse your demo at least twice and time it",
        "Prepare a 5-slide deck: problem, architecture, demo, challenges, what's next",
        "Present at Demo Day",
        "Submit your final project link and reflection below",
        "Write a LinkedIn post about what you built and tag GDGoC BUK",
        "Pick your holiday learning plan on the Career page",
      ],
      challenge:
        "Judges' bonus question: explain in 60 seconds how you would rebuild your architecture on AWS.",
      deliverable:
        "Final project link + a short reflection on what you learned and what's next.",
      resources: [
        R("Google Cloud Skills Boost", "https://www.cloudskillsboost.google/"),
        R(
          "Kubernetes basics tutorial",
          "https://kubernetes.io/docs/tutorials/kubernetes-basics/",
        ),
        R("Killercoda — free interactive labs", "https://killercoda.com/"),
      ],
      quiz: [
        {
          q: "Which command lists running containers?",
          o: ["docker images", "docker ps", "docker run", "docker logs"],
          a: 1,
          e: "Add -a to include stopped containers.",
        },
        {
          q: "Which Google Cloud service runs containers without you managing servers?",
          o: ["Compute Engine", "Cloud Run", "Cloud Storage", "Cloud DNS"],
          a: 1,
          e: "Cloud Run is serverless containers.",
        },
        {
          q: "chmod 600 secret.txt gives…",
          o: [
            "Everyone full access",
            "Owner read/write only",
            "Owner execute only",
            "Group read only",
          ],
          a: 1,
          e: "6 = rw- for the owner, 0 for group and others. Common for SSH keys.",
        },
        {
          q: "What does git revert do differently from git reset?",
          o: [
            "Nothing",
            "It adds a new commit that undoes changes instead of rewriting history",
            "It deletes the repo",
            "It only works offline",
          ],
          a: 1,
          e: "That's why revert is safe on shared branches.",
        },
        {
          q: "What does terraform destroy do?",
          o: [
            "Deletes the Terraform binary",
            "Deletes every resource managed by the configuration",
            "Deletes only the state file",
            "Formats your code",
          ],
          a: 1,
          e: "Great for cost control after labs.",
        },
      ],
    },
  ];

export { modules, topicGuideId };
