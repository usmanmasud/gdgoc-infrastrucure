  // ---------- Career tracks ----------
  const careers = [
    {
      id: "cloud",
      name: "Cloud Engineer",
      color: "blue",
      blurb:
        "Design, build and operate infrastructure on Google Cloud, AWS or Azure.",
      roles: [
        "Cloud Engineer",
        "Cloud Support Engineer",
        "Junior Cloud Architect",
      ],
      skills: [
        "Networking & VPC design",
        "IAM & security basics",
        "Compute, storage, databases",
        "Terraform",
        "Cost management",
      ],
      steps: [
        "Complete Google Cloud Skills Boost: Google Cloud Computing Foundations",
        "Earn the Google Cloud Digital Leader certification",
        "Rebuild CampusBoard entirely with Terraform on Google Cloud",
        "Prepare for and book the Associate Cloud Engineer exam",
        "Build the same architecture on AWS and write a comparison blog post",
      ],
      certs: [
        "Google Cloud Digital Leader",
        "Associate Cloud Engineer",
        "AWS Certified Cloud Practitioner",
        "AWS Solutions Architect – Associate",
      ],
    },
    {
      id: "devops",
      name: "DevOps Engineer",
      color: "green",
      blurb: "Automate how software is built, tested, shipped and run.",
      roles: [
        "DevOps Engineer",
        "Build & Release Engineer",
        "Platform Engineer",
      ],
      skills: [
        "CI/CD pipelines",
        "Docker & Kubernetes",
        "Terraform",
        "Scripting (Bash, Python)",
        "Monitoring",
      ],
      steps: [
        "Add tests, linting and image scanning to CampusBoard's pipeline",
        "Learn Kubernetes basics on Killercoda or Minikube",
        "Deploy CampusBoard to GKE Autopilot with a Helm chart",
        "Set up Prometheus + Grafana for your app",
        "Aim for KCNA, then CKAD or the Terraform Associate exam",
      ],
      certs: [
        "Associate Cloud Engineer",
        "Kubernetes and Cloud Native Associate (KCNA)",
        "HashiCorp Terraform Associate",
        "Professional Cloud DevOps Engineer (later)",
      ],
    },
    {
      id: "sre",
      name: "Site Reliability Engineer",
      color: "red",
      blurb: "Keep systems fast and available using software engineering.",
      roles: ["SRE", "Production Engineer", "Infrastructure Engineer"],
      skills: [
        "Deep Linux & networking",
        "Observability: metrics, logs, traces",
        "Incident response",
        "Python or Go",
        "Capacity planning",
      ],
      steps: [
        "Read Google's free SRE book chapters on SLOs and incident response",
        "Solve 10 challenges on SadServers",
        "Define SLIs/SLOs and alerts for CampusBoard in Cloud Monitoring",
        "Write a Python or Go tool that automates something you do by hand",
        "Run a game day: break your app, recover it, write a post-mortem",
      ],
      certs: [
        "Associate Cloud Engineer",
        "Linux Foundation Certified SysAdmin (LFCS)",
        "Professional Cloud DevOps Engineer (later)",
      ],
    },
    {
      id: "security",
      name: "Cloud Security / DevSecOps",
      color: "yellow",
      blurb:
        "Protect cloud systems: identities, networks, data and the software supply chain.",
      roles: [
        "Cloud Security Analyst",
        "DevSecOps Engineer",
        "Security Engineer",
      ],
      skills: [
        "IAM & least privilege",
        "Network security",
        "Vulnerability scanning",
        "Logging & detection",
        "Compliance basics",
      ],
      steps: [
        "Audit CampusBoard's IAM: remove every permission it doesn't need",
        "Add Trivy (image scanning) and Dependabot to your pipeline",
        "Play cloud CTFs (e.g. flaws.cloud) and write up what you learned",
        "Learn the OWASP Top 10 and secure one endpoint of your API",
        "Study for CompTIA Security+ or Google Cloud security courses",
      ],
      certs: [
        "CompTIA Security+",
        "Google Cloud Digital Leader",
        "Professional Cloud Security Engineer (later)",
      ],
    },
    {
      id: "builder",
      name: "Backend / Full-stack Builder",
      color: "blue",
      blurb:
        "Build products and ship them yourself, with cloud skills as your superpower.",
      roles: ["Backend Developer", "Full-stack Developer", "Startup founder"],
      skills: [
        "An API framework (Express, FastAPI, Django)",
        "Databases",
        "Docker & Cloud Run",
        "Firebase",
        "CI/CD",
      ],
      steps: [
        "Pick one backend language and framework and stick with it",
        "Build a real API for a campus problem and deploy it on Cloud Run",
        "Add authentication with Firebase Auth",
        "Automate deploys with GitHub Actions",
        "Ship it to real users and collect feedback",
      ],
      certs: [
        "Associate Cloud Engineer",
        "Professional Cloud Developer (later)",
      ],
    },
    {
      id: "explore",
      name: "Still Exploring",
      color: "green",
      blurb:
        "Not sure yet? That's fine. Build broad foundations and try things out.",
      roles: ["Any of the above, once you've tried them"],
      skills: ["Linux", "Networking", "Git", "Docker", "One cloud"],
      steps: [
        "Finish every lab in this semester's roadmap",
        "Complete one Google Cloud Arcade game per month",
        "Try one mini project from each track above",
        "Talk to a working engineer at a cluster guest talk",
        "Pick a track by the start of next semester",
      ],
      certs: [
        "Google Cloud Digital Leader",
        "AWS Certified Cloud Practitioner",
      ],
    },
  ];

export { careers };
