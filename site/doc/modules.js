// Keep existing labs in place; append new ones so saved progress stays aligned.
// Quiz answer indexes are zero-based.
  const R = (title, url) => ({ title, url });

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
      labs: [
        "Create a workflow that lints and tests your code on every push",
        "Add a job that builds your Docker image and pushes it to Artifact Registry",
        "Deploy to Cloud Run automatically from GitHub Actions using repository secrets",
        "Install Terraform and write a main.tf that creates a Cloud Storage bucket",
        "Run terraform init, plan and apply, then destroy, and read the state file",
        "Add a workflow status badge to your README",
      ],
      challenge:
        "Use Terraform to create Week 6's VM and firewall rule with one terraform apply, using variables for the region and machine type.",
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

export { modules };
