  // ---------- Practice: flashcards ----------
  const C = (id, deck, front, back) => ({ id, deck, front, back });
  const cards = [
    C(
      "m1",
      "Cloud map",
      "Virtual machines",
      "Google Cloud: Compute Engine · AWS: EC2 · Azure: Virtual Machines",
    ),
    C(
      "m2",
      "Cloud map",
      "Object storage",
      "Google Cloud: Cloud Storage · AWS: S3 · Azure: Blob Storage",
    ),
    C(
      "m3",
      "Cloud map",
      "Serverless containers",
      "Google Cloud: Cloud Run · AWS: App Runner / ECS Fargate · Azure: Container Apps",
    ),
    C(
      "m4",
      "Cloud map",
      "Functions (FaaS)",
      "Google Cloud: Cloud Run functions · AWS: Lambda · Azure: Functions",
    ),
    C(
      "m5",
      "Cloud map",
      "Managed Kubernetes",
      "Google Cloud: GKE · AWS: EKS · Azure: AKS",
    ),
    C(
      "m6",
      "Cloud map",
      "Managed relational DB",
      "Google Cloud: Cloud SQL · AWS: RDS · Azure: Azure SQL",
    ),
    C(
      "m7",
      "Cloud map",
      "Private network",
      "Google Cloud: VPC · AWS: VPC · Azure: Virtual Network",
    ),
    C(
      "m8",
      "Cloud map",
      "Identity & access",
      "Google Cloud: IAM · AWS: IAM · Azure: Entra ID + RBAC",
    ),
    C(
      "m9",
      "Cloud map",
      "Monitoring",
      "Google Cloud: Cloud Monitoring · AWS: CloudWatch · Azure: Monitor",
    ),
    C(
      "m10",
      "Cloud map",
      "DNS",
      "Google Cloud: Cloud DNS · AWS: Route 53 · Azure: DNS",
    ),
    C(
      "m11",
      "Cloud map",
      "Load balancing",
      "Google Cloud: Cloud Load Balancing · AWS: Elastic Load Balancing · Azure: Load Balancer",
    ),
    C(
      "m12",
      "Cloud map",
      "Container registry",
      "Google Cloud: Artifact Registry · AWS: ECR · Azure: Container Registry",
    ),

    C(
      "k1",
      "Concepts",
      "IaaS vs PaaS vs SaaS",
      "IaaS: you rent servers (Compute Engine). PaaS: you bring code, they run it (Cloud Run, App Engine). SaaS: finished software (Gmail).",
    ),
    C(
      "k2",
      "Concepts",
      "DevOps",
      "A culture and set of practices that bring development and operations together to ship changes quickly and reliably through automation, measurement and shared ownership.",
    ),
    C(
      "k3",
      "Concepts",
      "CIDR /16 vs /24",
      "/16 = 65,536 addresses (e.g. 10.0.0.0/16). /24 = 256 addresses. A smaller number after the slash means a bigger network.",
    ),
    C(
      "k4",
      "Concepts",
      "Container image vs container",
      "An image is the read-only template (like a class). A container is a running instance of it (like an object).",
    ),
    C(
      "k5",
      "Concepts",
      "Idempotent",
      "Running it once or ten times gives the same result. Terraform apply and good Bash scripts aim for this.",
    ),
    C(
      "k6",
      "Concepts",
      "High availability",
      "Designing so the service keeps working when a component fails, e.g. running in multiple zones behind a load balancer.",
    ),
    C(
      "k7",
      "Concepts",
      "Horizontal vs vertical scaling",
      "Horizontal: add more machines/instances. Vertical: make one machine bigger.",
    ),
    C(
      "k8",
      "Concepts",
      "SLI, SLO, SLA",
      "SLI: what you measure (latency). SLO: your target (99.9% < 300 ms). SLA: the promise to customers, with penalties.",
    ),
    C(
      "k9",
      "Concepts",
      "Stateless service",
      "Keeps no user data in memory or on local disk between requests, so any instance can serve any request. Required for Cloud Run scaling.",
    ),
    C(
      "k10",
      "Concepts",
      "Reverse proxy",
      "Sits in front of servers, receives client requests and forwards them. Adds TLS, routing, caching and load balancing.",
    ),
    C(
      "k11",
      "Concepts",
      "Blue/green deployment",
      "Run the new version (green) next to the old (blue) and switch traffic when it's healthy, so rollback is instant.",
    ),
    C(
      "k12",
      "Concepts",
      "Shift-left security",
      "Catching security problems early: scanning code, dependencies and images in CI instead of after deployment.",
    ),
  ];

export { cards };
