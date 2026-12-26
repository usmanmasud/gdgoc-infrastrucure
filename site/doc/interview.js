  // ---------- Practice: interview questions ----------
  const interview = [
    {
      id: "i1",
      t: "Linux",
      q: "What happens when you type a URL into a browser and press Enter?",
      a: "DNS resolves the name to an IP (cache → resolver → root/TLD/authoritative), the browser opens a TCP connection (and a TLS handshake for HTTPS), sends an HTTP request, the server (often behind a load balancer/reverse proxy) responds, and the browser renders HTML and fetches CSS/JS/images.",
    },
    {
      id: "i2",
      t: "Linux",
      q: "A server is slow. How do you investigate?",
      a: "Check load and CPU (uptime, top/htop), memory (free -h), disk space and I/O (df -h, iostat), network (ss, ping), then application logs (journalctl, /var/log). Work from symptoms to the specific process.",
    },
    {
      id: "i3",
      t: "Linux",
      q: "Explain chmod 755 and when you'd use it.",
      a: "Owner rwx (7), group r-x (5), others r-x (5). Typical for scripts, binaries and web directories that others need to read and execute but not modify.",
    },
    {
      id: "i4",
      t: "Linux",
      q: "What is the difference between a process and a thread?",
      a: "A process has its own memory space; threads are execution units inside a process that share its memory. Processes are isolated, threads are lighter but need synchronization.",
    },
    {
      id: "i5",
      t: "Networking",
      q: "TCP vs UDP?",
      a: "TCP is connection-oriented, reliable and ordered (HTTP, SSH). UDP is connectionless and faster with no delivery guarantee (DNS queries, video calls, gaming).",
    },
    {
      id: "i6",
      t: "Networking",
      q: "What is the difference between a load balancer and a reverse proxy?",
      a: "A reverse proxy forwards client requests to backend servers (can add TLS, caching, routing). A load balancer is a reverse proxy whose main job is distributing traffic across many backends with health checks.",
    },
    {
      id: "i7",
      t: "Networking",
      q: "What is NAT and why is it used?",
      a: "Network Address Translation rewrites private IPs to a public IP at the edge, so many private machines share one public address and aren't directly reachable from the internet.",
    },
    {
      id: "i8",
      t: "Git",
      q: "Merge vs rebase?",
      a: "Merge combines histories with a merge commit and preserves exactly what happened. Rebase replays your commits on top of another branch for a linear history. Don't rebase shared/public branches.",
    },
    {
      id: "i9",
      t: "Git",
      q: "You committed a secret to GitHub. What do you do?",
      a: "Rotate/revoke the secret immediately (assume it's compromised), remove it from history (git filter-repo or BFG) and force-push, add it to .gitignore, and use a secret manager or CI secrets from then on.",
    },
    {
      id: "i10",
      t: "Docker",
      q: "Why are containers useful compared to installing apps directly on servers?",
      a: "They package the app with its dependencies, so it runs the same everywhere; they start fast, are isolated, are easy to version and roll back, and are the unit that Cloud Run, Kubernetes and CI/CD work with.",
    },
    {
      id: "i11",
      t: "Docker",
      q: "How do you make a Docker image smaller?",
      a: "Use slim/alpine or distroless base images, multi-stage builds, a .dockerignore, combine RUN steps and clean caches, and only copy what the app needs at runtime.",
    },
    {
      id: "i12",
      t: "Docker",
      q: "What's the difference between CMD and ENTRYPOINT?",
      a: "ENTRYPOINT sets the executable that always runs; CMD provides default arguments (or a default command) that can be overridden at docker run.",
    },
    {
      id: "i13",
      t: "Cloud",
      q: "When would you choose Cloud Run over Compute Engine?",
      a: "For stateless HTTP services or jobs packaged as containers: no server management, automatic scaling (to zero), pay per use. Choose Compute Engine when you need full OS control, special software, GPUs or long-running stateful processes.",
    },
    {
      id: "i14",
      t: "Cloud",
      q: "How do you keep cloud costs under control as a student?",
      a: "Budgets and alerts, the free tier, smallest machine types, scale-to-zero services, deleting resources after labs (terraform destroy), and labels to see what is spending.",
    },
    {
      id: "i15",
      t: "Cloud",
      q: "Explain IAM roles and service accounts with an example.",
      a: "A role is a set of permissions; you grant roles to principals. Example: the Cloud Run service runs as a service account that only has roles/cloudsql.client and roles/storage.objectViewer, nothing more.",
    },
    {
      id: "i16",
      t: "DevOps",
      q: "Describe a CI/CD pipeline you would build.",
      a: "On every PR: lint, test, build the image. On merge to main: build, scan, push to Artifact Registry, deploy to staging, run smoke tests, then deploy to production, with secrets from the CI secret store or Workload Identity Federation.",
    },
    {
      id: "i17",
      t: "DevOps",
      q: "What is Infrastructure as Code and why does it matter?",
      a: "Defining infrastructure in version-controlled files (Terraform). It's repeatable, reviewable through PRs, documents itself, and lets you recreate or destroy environments with one command.",
    },
    {
      id: "i18",
      t: "DevOps",
      q: "Your deployment broke production. What do you do?",
      a: "Communicate, roll back to the last good version first (restore service), then investigate with logs and metrics, fix forward with a test that catches it, and write a blameless post-mortem.",
    },
    {
      id: "i19",
      t: "Behavioural",
      q: "Tell me about a technical problem you solved (use STAR).",
      a: "Situation: the context. Task: what you had to do. Action: the specific steps you took (commands, debugging, decisions). Result: the outcome, ideally measurable, and what you learned. Your CampusBoard project is a great source.",
    },
    {
      id: "i20",
      t: "Behavioural",
      q: "Why cloud / DevOps?",
      a: "Be specific and honest: what you enjoyed building, a moment it clicked, and where you want to grow. Mention projects and what you learned, not just tool names.",
    },
  ];

export { interview };
