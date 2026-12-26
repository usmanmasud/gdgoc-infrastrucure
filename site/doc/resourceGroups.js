  const R = (title, url) => ({ title, url });
  const resourceGroups = [
    {
      title: "Official learning platforms",
      items: [
        R("Google Cloud Skills Boost", "https://www.cloudskillsboost.google/"),
        R("Google Cloud documentation", "https://cloud.google.com/docs"),
        R("Google Developer Program", "https://developers.google.com/profile"),
        R("AWS Skill Builder", "https://skillbuilder.aws/"),
        R(
          "Microsoft Learn: Azure fundamentals",
          "https://learn.microsoft.com/training/azure/",
        ),
      ],
    },
    {
      title: "Practice playgrounds",
      items: [
        R(
          "OverTheWire: Bandit (Linux)",
          "https://overthewire.org/wargames/bandit/",
        ),
        R("SadServers (troubleshooting)", "https://sadservers.com/"),
        R("Learn Git Branching", "https://learngitbranching.js.org/"),
        R("Play with Docker", "https://labs.play-with-docker.com/"),
        R("Killercoda (Kubernetes, Linux)", "https://killercoda.com/"),
      ],
    },
    {
      title: "Roadmaps & references",
      items: [
        R("roadmap.sh: DevOps", "https://roadmap.sh/devops"),
        R("Google SRE books (free)", "https://sre.google/books/"),
        R("The Twelve-Factor App", "https://12factor.net/"),
        R("explainshell", "https://explainshell.com/"),
        R(
          "Google Cloud ↔ AWS ↔ Azure comparison",
          "https://cloud.google.com/docs/get-started/aws-azure-gcp-service-comparison",
        ),
      ],
    },
  ];

export { resourceGroups };
