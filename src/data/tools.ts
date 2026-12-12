import type { DevOpsTool, ToolCategory } from '../types/game';

export interface CategoryMeta {
  id: ToolCategory;
  label: string;
  shortLabel: string;
  description: string;
}

export const TOOL_CATEGORIES: readonly CategoryMeta[] = [
  {
    id: 'linux-net',
    label: 'Linux & Networking',
    shortLabel: 'Linux / Net',
    description: 'OS diagnostics, HTTP/TLS debugging, process supervision, and reverse proxies.',
  },
  {
    id: 'containers',
    label: 'Containers & Packaging',
    shortLabel: 'Containers',
    description: 'Immutable application packaging, local multi-service stacks, and slim runtimes.',
  },
  {
    id: 'cicd',
    label: 'CI/CD & GitOps',
    shortLabel: 'CI/CD',
    description: 'Automated test/build pipelines, artifact promotion, and declarative Git deployments.',
  },
  {
    id: 'iac-cloud',
    label: 'IaC & Cloud Provisioning',
    shortLabel: 'IaC / Cloud',
    description: 'Declarative cloud infrastructure, server configuration, and VM image baking.',
  },
  {
    id: 'orchestration',
    label: 'Orchestration & Routing',
    shortLabel: 'Kubernetes',
    description: 'Cluster scheduling, package templating, ingress routing, and autoscaling.',
  },
  {
    id: 'observability',
    label: 'Observability & Telemetry',
    shortLabel: 'Observability',
    description: 'Metrics, dashboards, centralized logs, and distributed tracing.',
  },
  {
    id: 'security',
    label: 'DevSecOps & Secrets',
    shortLabel: 'Security',
    description: 'Container scanning, secret management, policy-as-code, and SBOM verification.',
  },
];

export const DEVOPS_TOOLS: readonly DevOpsTool[] = [
  {
    id: 'bash-coreutils',
    name: 'Bash & Linux Coreutils',
    category: 'linux-net',
    tagline: 'Automate OS inspection, text pipelines, and glue scripts on any server or runner.',
    sweBridge: 'Like your language REPL + standard library, except directly over processes, files, and pipes.',
    whenToUse: [
      'Inspecting files, logs, permissions, and exit codes inside CI runners or containers.',
      'Writing short (<50 line) glue scripts in CI steps or entrypoint wrappers.',
      'Composing quick diagnostics with grep, awk, jq, and xargs.',
    ],
    whenNotToUse: [
      'Complex business logic, API integrations, or error-prone JSON parsing — switch to Python or Go.',
      'Idempotent multi-server provisioning — use Ansible or Terraform instead.',
    ],
    alternatives: ['Python', 'Go CLI', 'PowerShell'],
    snippet: 'set -euo pipefail\nps aux --sort=-%mem | head -n 10',
    complexity: 'Starter',
    stageOrder: 1,
  },
  {
    id: 'curl-dig-ss',
    name: 'curl, dig & ss',
    category: 'linux-net',
    tagline: 'The holy trinity for debugging DNS resolution, TCP sockets, and TLS/HTTP endpoints.',
    sweBridge: 'Think Chrome DevTools Network tab, but from inside a headless container or server.',
    whenToUse: [
      'Verifying DNS records (dig), open listening ports (ss -tulpn), and TLS/HTTP headers (curl -v).',
      'Proving whether a bug is network/firewall-related before touching application code.',
    ],
    whenNotToUse: [
      'Long-term packet capture across nodes — reach for tcpdump or Wireshark.',
      'Continuous synthetic uptime monitoring — use Prometheus Blackbox Exporter or Checkly.',
    ],
    alternatives: ['httpie', 'openssl s_client', 'tcpdump'],
    snippet: 'ss -tulpn | grep :8080\ncurl -Iv --connect-timeout 5 https://api.example.com/health',
    complexity: 'Starter',
    stageOrder: 1,
  },
  {
    id: 'systemd',
    name: 'systemd & journalctl',
    category: 'linux-net',
    tagline: 'Linux service supervisor that starts daemons, restarts crashes, and centralizes logs.',
    sweBridge: 'Like PM2 or nodemon for Node, built natively into almost every Linux distribution.',
    whenToUse: [
      'Running long-lived binaries or agents directly on a Linux VM with auto-restart and boot startup.',
      'Reading structured daemon logs quickly with journalctl -u myservice -f.',
    ],
    whenNotToUse: [
      'Inside standard Docker containers — containers already supervise PID 1 via the container runtime.',
      'Orchestrating workloads across multiple hosts — use Kubernetes or Nomad.',
    ],
    alternatives: ['Docker restart policies', 'supervisord', 'Kubernetes Pod lifecycle'],
    snippet: 'systemctl status nginx --no-pager\njournalctl -u api.service --since "15 min ago" -f',
    complexity: 'Starter',
    stageOrder: 1,
  },
  {
    id: 'nginx-caddy',
    name: 'Nginx / Caddy',
    category: 'linux-net',
    tagline: 'Reverse proxy, TLS terminator, static file server, and Layer-7 load balancer.',
    sweBridge: 'Like an Express/Fastify middleware router sitting in front of all your backend services.',
    whenToUse: [
      'Terminating HTTPS/TLS certificates and forwarding traffic to localhost app ports.',
      'Serving static SPA assets with security headers, gzip/brotli, and rate limiting.',
      'Choosing Caddy when you want automatic Let’s Encrypt HTTPS with minimal config.',
    ],
    whenNotToUse: [
      'Dynamic Kubernetes service discovery with dozens of microservices — use an Ingress Controller or Gateway API.',
    ],
    alternatives: ['Traefik', 'HAProxy', 'Envoy', 'Cloudflare'],
    snippet: 'server {\n  listen 443 ssl http2;\n  location /api/ { proxy_pass http://127.0.0.1:3000; }\n}',
    complexity: 'Core',
    stageOrder: 1,
  },
  {
    id: 'git-hooks-conventional',
    name: 'Trunk-Based Git & SemVer',
    category: 'cicd',
    tagline: 'Small PRs, short-lived branches, Conventional Commits, and automated semantic releases.',
    sweBridge: 'You already use Git; DevOps turns commit history into automated versioning & release triggers.',
    whenToUse: [
      'Shipping continuously from main with feature flags instead of painful multi-week release branches.',
      'Generating changelogs and container tags (v1.4.2) automatically from commit messages.',
    ],
    whenNotToUse: [
      'Enforcing heavy client-side pre-push hooks that slow developers down — run heavy checks in CI.',
    ],
    alternatives: ['GitFlow (for strict multi-version enterprise releases)'],
    snippet: 'feat(auth): enforce PKCE on OAuth callback\n# Triggers minor bump 1.3.0 -> 1.4.0',
    complexity: 'Starter',
    stageOrder: 2,
  },
  {
    id: 'oci-registry',
    name: 'OCI Registries (GHCR / ECR / GAR)',
    category: 'cicd',
    tagline: 'Immutable versioned storage for Docker images, Helm charts, and signed artifacts.',
    sweBridge: 'Like npm or PyPI, except for entire runnable container filesystems and deployment packages.',
    whenToUse: [
      'Storing build artifacts tagged by Git SHA (e.g., sha-9a1b2c) so deployments are 100% reproducible.',
      'Enabling vulnerability scanning and lifecycle cleanup policies on old image tags.',
    ],
    whenNotToUse: [
      'Deploying by mutating `:latest` in production — always pin immutable SHA or SemVer tags.',
    ],
    alternatives: ['Docker Hub', 'Harbor (self-hosted)', 'JFrog Artifactory'],
    snippet: 'docker tag app:build ghcr.io/org/app:sha-8f21a9\ndocker push ghcr.io/org/app:sha-8f21a9',
    complexity: 'Starter',
    stageOrder: 2,
  },
  {
    id: 'docker',
    name: 'Docker & Multi-Stage Builds',
    category: 'containers',
    tagline: 'Package your app and its exact OS/runtime dependencies into a portable OCI image.',
    sweBridge: 'Like compiling a statically linked binary that carries its own isolated virtual filesystem.',
    whenToUse: [
      'Eliminating "works on my machine" across dev, CI, and production environments.',
      'Using multi-stage Dockerfiles to compile in a builder image and ship a tiny distroless/alpine runtime.',
    ],
    whenNotToUse: [
      'When you need full kernel isolation for untrusted multi-tenant code — use VMs or Firecracker microVMs.',
      'Running stateful high-IOPS databases without careful volume/backup strategy.',
    ],
    alternatives: ['Podman (daemonless)', 'Buildpacks', 'Nix'],
    snippet: 'FROM node:22-alpine AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci && npm run build\nFROM gcr.io/distroless/nodejs22-debian12\nCOPY --from=build /app/dist ./dist',
    complexity: 'Starter',
    stageOrder: 3,
  },
  {
    id: 'docker-compose',
    name: 'Docker Compose',
    category: 'containers',
    tagline: 'Declarative YAML to spin up an app, database, cache, and queue on one host.',
    sweBridge: 'Like a `package.json` scripts runner that boots Postgres, Redis, and your API together.',
    whenToUse: [
      'Local developer onboarding (`docker compose up`) with zero manual DB installs.',
      'Running integration tests in CI against real Postgres/Redis containers.',
      'Simple single-VPS production deployments for small teams or side projects.',
    ],
    whenNotToUse: [
      'Multi-node high availability, automated node failover, or dynamic horizontal scaling — use Kubernetes.',
    ],
    alternatives: ['Testcontainers', 'Devcontainers', 'Kubernetes (for multi-node)'],
    snippet: 'services:\n  api:\n    build: .\n    depends_on:\n      db: { condition: service_healthy }',
    complexity: 'Starter',
    stageOrder: 3,
  },
  {
    id: 'github-actions',
    name: 'GitHub Actions',
    category: 'cicd',
    tagline: 'Event-driven CI/CD pipelines natively integrated with PRs, OIDC cloud auth, and runners.',
    sweBridge: 'Like event listeners (`on: pull_request`) that execute containerized build/test DAGs.',
    whenToUse: [
      'Running lint, unit tests, SAST scans, Docker builds, and deploys directly on GitHub repos.',
      'Using OIDC federation to assume AWS/GCP roles without storing static cloud access keys.',
    ],
    whenNotToUse: [
      'Continuous drift reconciliation inside a Kubernetes cluster — pair with ArgoCD or Flux.',
      'Ultra-complex self-hosted monorepo caching needs where Buildkite or Bazel shines.',
    ],
    alternatives: ['GitLab CI', 'CircleCI', 'Buildkite', 'Jenkins'],
    snippet: 'permissions:\n  id-token: write\n  contents: read\nsteps:\n  - uses: actions/checkout@v4\n  - run: npm test',
    complexity: 'Core',
    stageOrder: 4,
  },
  {
    id: 'gitlab-ci',
    name: 'GitLab CI/CD',
    category: 'cicd',
    tagline: 'All-in-one CI/CD pipelines with built-in container registry, environments, and DAG stages.',
    sweBridge: 'Similar to GitHub Actions, bundled tightly with GitLab repos, MR approvals, and runners.',
    whenToUse: [
      'Organizations already hosting code on GitLab or requiring air-gapped self-hosted CI.',
      'Multi-environment manual promotion gates (`staging -> prod`) with built-in review apps.',
    ],
    whenNotToUse: [
      'When your code lives on GitHub — don’t mirror repos just for CI.',
    ],
    alternatives: ['GitHub Actions', 'Drone CI', 'Jenkins'],
    snippet: 'deploy_prod:\n  stage: deploy\n  when: manual\n  environment: production\n  script: ["./deploy.sh"]',
    complexity: 'Core',
    stageOrder: 4,
  },
  {
    id: 'argocd',
    name: 'Argo CD',
    category: 'cicd',
    tagline: 'Declarative GitOps continuous delivery controller that syncs Kubernetes to Git state.',
    sweBridge: 'Like React reconciliation: Git is the state store, and Argo CD continuously reconciles the cluster.',
    whenToUse: [
      'Deploying to Kubernetes clusters without giving CI runners direct cluster-admin credentials.',
      'Auto-detecting manual `kubectl edit` drift and rolling back via `git revert`.',
    ],
    whenNotToUse: [
      'Deploying serverless functions, bare VMs, or non-Kubernetes workloads.',
    ],
    alternatives: ['Flux CD', 'Spinnaker', 'GitHub Actions push-deploy'],
    snippet: 'apiVersion: argoproj.io/v1alpha1\nkind: Application\nspec:\n  syncPolicy:\n    automated: { prune: true, selfHeal: true }',
    complexity: 'Advanced',
    stageOrder: 4,
  },
  {
    id: 'terraform',
    name: 'Terraform / OpenTofu',
    category: 'iac-cloud',
    tagline: 'Declarative Infrastructure as Code to provision cloud networks, databases, and clusters.',
    sweBridge: 'Like TypeScript interfaces + a diff engine (`plan`) that creates/updates AWS/GCP resources.',
    whenToUse: [
      'Provisioning VPCs, RDS databases, IAM roles, S3 buckets, and EKS/GKE clusters repeatably.',
      'Reviewing infrastructure diffs in PRs (`terraform plan`) before applying changes.',
    ],
    whenNotToUse: [
      'Installing OS packages or editing `/etc/nginx/nginx.conf` inside existing VMs — use Ansible or Packer.',
      'If your team wants pure TypeScript/Python loops & unit tests for IaC — consider Pulumi or AWS CDK.',
    ],
    alternatives: ['OpenTofu', 'Pulumi', 'AWS CDK', 'Crossplane'],
    snippet: 'resource "aws_s3_bucket" "artifacts" {\n  bucket = "opsquest-prod-artifacts"\n}\n# Always lock state remotely (S3 + lock)',
    complexity: 'Core',
    stageOrder: 5,
  },
  {
    id: 'ansible',
    name: 'Ansible',
    category: 'iac-cloud',
    tagline: 'Agentless SSH automation for configuring servers, OS packages, and legacy hosts.',
    sweBridge: 'Like an idempotent remote bash runner written in structured YAML playbooks.',
    whenToUse: [
      'Configuring bare-metal servers or VMs (users, firewall rules, systemd units, patches) over SSH.',
      'Standardizing configuration across dozens of existing Linux hosts without installing an agent.',
    ],
    whenNotToUse: [
      'Provisioning cloud topologies and tracking resource destruction — Terraform handles lifecycle state far better.',
      'Inside immutable containers — bake config into the Dockerfile instead.',
    ],
    alternatives: ['SaltStack', 'Chef', 'Packer (for immutable VM baking)'],
    snippet: '- name: Ensure nginx is installed and running\n  ansible.builtin.service:\n    name: nginx\n    state: started\n    enabled: true',
    complexity: 'Core',
    stageOrder: 5,
  },
  {
    id: 'packer',
    name: 'HashiCorp Packer',
    category: 'iac-cloud',
    tagline: 'Bake pre-configured golden VM images (AMIs) so autoscaling boots in seconds.',
    sweBridge: 'Dockerfile for virtual machines — build once, boot identical instances everywhere.',
    whenToUse: [
      'Autoscaling EC2/GCE VM groups where running Ansible on boot would take 8 minutes.',
      'Enforcing CIS-hardened OS baselines across all cloud virtual machines.',
    ],
    whenNotToUse: [
      'Containerized workloads — Dockerfiles already produce immutable images.',
    ],
    alternatives: ['EC2 Image Builder', 'NixOS images'],
    snippet: 'build {\n  sources = ["source.amazon-ebs.ubuntu"]\n  provisioner "shell" { inline = ["apt-get update && ..."] }\n}',
    complexity: 'Advanced',
    stageOrder: 5,
  },
  {
    id: 'cloud-iam-vpc',
    name: 'Cloud IAM & VPC Networking',
    category: 'iac-cloud',
    tagline: 'Least-privilege identity boundaries, private subnets, NAT gateways, and security groups.',
    sweBridge: 'Like OAuth scopes + private LAN VLANs protecting your backend from the public internet.',
    whenToUse: [
      'Isolating databases in private subnets with zero public IP addresses.',
      'Granting workloads short-lived IAM Roles instead of hardcoded API keys.',
    ],
    whenNotToUse: [
      'Never use root cloud accounts or `Action: "*"` wildcard IAM policies in production.',
    ],
    alternatives: ['AWS IAM + VPC', 'GCP IAM + VPC', 'Azure RBAC + VNet'],
    snippet: 'Effect: "Allow"\nAction: ["s3:GetObject"]\nResource: "arn:aws:s3:::prod-config/*"',
    complexity: 'Core',
    stageOrder: 5,
  },
  {
    id: 'kubernetes',
    name: 'Kubernetes (K8s)',
    category: 'orchestration',
    tagline: 'Self-healing container orchestrator for multi-node scheduling, rollouts, and scaling.',
    sweBridge: 'An operating system for your entire datacenter: schedules processes (Pods) across machines.',
    whenToUse: [
      'Running multiple microservices that need zero-downtime rolling updates, autoscaling, and self-healing.',
      'Standardizing deployment APIs across cloud providers or hybrid infrastructure.',
    ],
    whenNotToUse: [
      'A 2-person startup with one monolith + Postgres — managed PaaS (Render/Fly/Cloud Run) or Compose is far simpler.',
    ],
    alternatives: ['AWS ECS / Cloud Run', 'Nomad', 'Docker Compose (single host)'],
    snippet: 'kubectl rollout status deployment/checkout-api -n prod\nkubectl get pods -l app=checkout-api',
    complexity: 'Advanced',
    stageOrder: 6,
  },
  {
    id: 'helm',
    name: 'Helm',
    category: 'orchestration',
    tagline: 'Package manager and templated release tool for Kubernetes YAML manifests.',
    sweBridge: 'Like `npm` + `Handlebars` templates for Kubernetes Deployments, Services, and Ingresses.',
    whenToUse: [
      'Installing off-the-shelf cluster tools (Prometheus, cert-manager, ingress-nginx) in minutes.',
      'Packaging an app’s K8s manifests once and overriding `values-staging.yaml` vs `values-prod.yaml`.',
    ],
    whenNotToUse: [
      'When simple environment overlays suffice without template syntax — Kustomize is cleaner for small diffs.',
    ],
    alternatives: ['Kustomize', 'cdk8s', 'Jsonnet'],
    snippet: 'helm upgrade --install payments ./charts/api -f values-prod.yaml --atomic',
    complexity: 'Core',
    stageOrder: 6,
  },
  {
    id: 'kustomize',
    name: 'Kustomize',
    category: 'orchestration',
    tagline: 'Template-free Kubernetes manifest overlays built directly into kubectl (`kubectl apply -k`).',
    sweBridge: 'Like CSS inheritance or OOP overrides — a clean `base/` plus `overlays/prod/` patches.',
    whenToUse: [
      'Customizing your own team’s Kubernetes YAML across dev/staging/prod without `{{ .Values }}` boilerplate.',
    ],
    whenNotToUse: [
      'Distributing third-party configurable packages to external users — Helm is the ecosystem standard there.',
    ],
    alternatives: ['Helm', 'Carvel ytt'],
    snippet: 'kubectl apply -k overlays/production/',
    complexity: 'Core',
    stageOrder: 6,
  },
  {
    id: 'istio-linkerd',
    name: 'Service Mesh (Linkerd / Istio)',
    category: 'orchestration',
    tagline: 'Automatic mTLS encryption, retries, and canary traffic splitting between microservices.',
    sweBridge: 'Extracts retry logic, circuit breakers, and TLS out of every app codebase into sidecar proxies.',
    whenToUse: [
      'Compliance requires zero-trust mutual TLS (mTLS) between dozens of internal services.',
      'You need fine-grained L7 canary splits (e.g., 5% traffic to v2) and golden-signal per-route metrics.',
    ],
    whenNotToUse: [
      'Small clusters (<10 services) — a service mesh adds CPU/memory and debugging complexity you may not need yet.',
    ],
    alternatives: ['Cilium eBPF', 'Gateway API + App-level retries'],
    snippet: 'apiVersion: networking.istio.io/v1\nkind: VirtualService\n# Route 5% canary traffic to v2',
    complexity: 'Advanced',
    stageOrder: 6,
  },
  {
    id: 'prometheus',
    name: 'Prometheus',
    category: 'observability',
    tagline: 'Time-series metrics engine that scrapes `/metrics` endpoints and evaluates alert rules.',
    sweBridge: 'Like an automated profiler sampling counters & latency histograms across all services every 15s.',
    whenToUse: [
      'Tracking golden signals (latency p99, traffic RPS, error rate, CPU/memory saturation).',
      'Triggering Alertmanager pages when error budgets burn too fast.',
    ],
    whenNotToUse: [
      'Storing raw text logs or high-cardinality user IDs — use Loki/ELK for logs and avoid userId labels in metrics.',
    ],
    alternatives: ['Datadog', 'VictoriaMetrics', 'CloudWatch Metrics'],
    snippet: 'rate(http_requests_total{status=~"5.."}[5m]) / rate(http_requests_total[5m]) > 0.02',
    complexity: 'Core',
    stageOrder: 7,
  },
  {
    id: 'grafana',
    name: 'Grafana',
    category: 'observability',
    tagline: 'Unified visualization layer combining Prometheus metrics, Loki logs, and Tempo traces.',
    sweBridge: 'Your mission control dashboard turning raw time-series queries into SLO & incident panels.',
    whenToUse: [
      'Correlating a spike in 500 errors with a deploy annotation, container OOMs, and slow SQL traces.',
    ],
    whenNotToUse: [
      'Grafana visualizes data; it doesn’t store metrics/logs itself — pair with Prometheus/Loki/Tempo.',
    ],
    alternatives: ['Datadog Dashboards', 'Kibana', 'Chronosphere'],
    snippet: '# Provision dashboards as JSON in Git so dashboards are versioned like code',
    complexity: 'Starter',
    stageOrder: 7,
  },
  {
    id: 'loki-elk',
    name: 'Grafana Loki / ELK Stack',
    category: 'observability',
    tagline: 'Centralized log aggregation so you never SSH into 20 servers to grep log files.',
    sweBridge: 'Turns scattered `console.log` / `logger.info` JSON lines into searchable fleet-wide streams.',
    whenToUse: [
      'Choosing Loki when you want low-cost label-indexed logs alongside Prometheus & Grafana.',
      'Choosing Elasticsearch/OpenSearch when you need full-text search across huge unstructured JSON payloads.',
    ],
    whenNotToUse: [
      'Logging unmasked PII, JWTs, or credit card numbers — scrub sensitive fields before shipping.',
    ],
    alternatives: ['Datadog Logs', 'Vector + ClickHouse'],
    snippet: '{app="checkout-api", env="prod"} |= "timeout" | json | duration_ms > 500',
    complexity: 'Core',
    stageOrder: 7,
  },
  {
    id: 'opentelemetry',
    name: 'OpenTelemetry (OTel)',
    category: 'observability',
    tagline: 'Vendor-neutral SDK & Collector standard for distributed traces, metrics, and logs.',
    sweBridge: 'Like SLF4J/HTTP middleware for telemetry — instrument once, export to Jaeger, Tempo, or Datadog.',
    whenToUse: [
      'Debugging a slow user request hopping across API Gateway -> Auth -> Orders -> Postgres.',
      'Avoiding vendor lock-in to a single APM provider.',
    ],
    whenNotToUse: [
      'Tracing 100% of every health-check request at massive scale without tail/head sampling.',
    ],
    alternatives: ['Datadog APM proprietary SDK', 'Sentry Performance'],
    snippet: 'OTEL_EXPORTER_OTLP_ENDPOINT=http://otel-collector:4317\nOTEL_SERVICE_NAME=orders-api',
    complexity: 'Core',
    stageOrder: 7,
  },
  {
    id: 'trivy-snyk',
    name: 'Trivy / Snyk',
    category: 'security',
    tagline: 'Fast vulnerability, misconfiguration, and secret scanner for images, repos, and IaC.',
    sweBridge: 'Like ESLint + `npm audit` on steroids for OS packages, Dockerfiles, and Terraform.',
    whenToUse: [
      'Gating CI pipelines so images with CRITICAL fixable CVEs never reach production.',
      'Scanning Terraform/K8s manifests for public S3 buckets or privileged root containers.',
    ],
    whenNotToUse: [
      'Blindly failing builds on unfixable LOW CVEs without triage/VEX exceptions — tune severity thresholds.',
    ],
    alternatives: ['Grype', 'Wiz', 'Checkov (IaC)'],
    snippet: 'trivy image --severity HIGH,CRITICAL --exit-code 1 ghcr.io/org/api:sha-8f21a9',
    complexity: 'Starter',
    stageOrder: 7,
  },
  {
    id: 'vault-secrets',
    name: 'HashiCorp Vault / External Secrets',
    category: 'security',
    tagline: 'Dynamic secret injection, encryption-as-a-service, and automatic credential rotation.',
    sweBridge: 'Replaces `.env` files and hardcoded secrets with short-lived, audited runtime leases.',
    whenToUse: [
      'Generating short-lived DB credentials or rotating API keys centrally across microservices.',
      'Syncing cloud secret managers (AWS Secrets Manager / GCP Secret Manager) into Kubernetes via ESO.',
    ],
    whenNotToUse: [
      'Small single-cloud setups where native AWS/GCP Secrets Manager + IAM OIDC already meets needs.',
    ],
    alternatives: ['AWS Secrets Manager', 'SOPS (encrypted Git secrets)', 'Sealed Secrets'],
    snippet: 'vault read database/creds/readonly-role\n# Issues unique DB user valid for 1h',
    complexity: 'Advanced',
    stageOrder: 7,
  },
  {
    id: 'k6-chaos',
    name: 'k6 / Chaos Engineering',
    category: 'observability',
    tagline: 'Load testing in JavaScript and controlled failure injection before real traffic hits.',
    sweBridge: 'Unit tests verify logic; k6 & chaos experiments verify scalability and resilience under stress.',
    whenToUse: [
      'Validating autoscaling (HPA) and DB connection pools before a major launch.',
      'Verifying graceful shutdown (`SIGTERM`) and circuit breakers during dependency outages.',
    ],
    whenNotToUse: [
      'Running unannounced chaos experiments directly in production without blast-radius limits or abort buttons.',
    ],
    alternatives: ['Locust', 'Artillery', 'LitmusChaos'],
    snippet: 'k6 run --vus 100 --duration 60s load-test.js',
    complexity: 'Core',
    stageOrder: 7,
  },
];

export interface DecisionRule {
  id: string;
  need: string;
  teamScale: 'Solo / Startup' | 'Growing Team' | 'Enterprise';
  recommendedToolIds: readonly string[];
  avoidToolIds: readonly string[];
  reasoning: string;
}

export const TOOL_DECISION_RULES: readonly DecisionRule[] = [
  {
    id: 'dec-local-stack',
    need: 'Run API + Postgres + Redis locally & in CI integration tests',
    teamScale: 'Solo / Startup',
    recommendedToolIds: ['docker', 'docker-compose'],
    avoidToolIds: ['kubernetes', 'istio-linkerd'],
    reasoning:
      'Docker Compose gives deterministic local & CI parity in 20 lines of YAML without running a full Kubernetes control plane.',
  },
  {
    id: 'dec-cloud-infra',
    need: 'Create VPCs, managed Postgres, S3 buckets, and IAM roles reliably',
    teamScale: 'Growing Team',
    recommendedToolIds: ['terraform', 'cloud-iam-vpc'],
    avoidToolIds: ['ansible', 'bash-coreutils'],
    reasoning:
      'Terraform tracks cloud resource state (`plan`/`apply`) and safely handles creation, updates, and destruction across environments.',
  },
  {
    id: 'dec-vm-config',
    need: 'Configure OS packages, users, and systemd services on 15 existing Linux VMs',
    teamScale: 'Growing Team',
    recommendedToolIds: ['ansible', 'systemd'],
    avoidToolIds: ['terraform'],
    reasoning:
      'Ansible excels at agentless SSH configuration inside VMs, whereas Terraform is built to provision the VMs and cloud network themselves.',
  },
  {
    id: 'dec-k8s-cd',
    need: 'Deploy 20 microservices to Kubernetes with drift detection & instant git-revert rollbacks',
    teamScale: 'Enterprise',
    recommendedToolIds: ['argocd', 'helm', 'kubernetes'],
    avoidToolIds: ['docker-compose'],
    reasoning:
      'GitOps with Argo CD pulls desired Helm/Kustomize state from Git continuously, eliminating static cluster-admin credentials in CI.',
  },
  {
    id: 'dec-observability',
    need: 'Debug why checkout p99 latency jumped to 4s after today’s deploy',
    teamScale: 'Growing Team',
    recommendedToolIds: ['prometheus', 'grafana', 'opentelemetry', 'loki-elk'],
    avoidToolIds: ['bash-coreutils'],
    reasoning:
      'Metrics (Prometheus) alert on the p99 spike, traces (OTel) pinpoint the slow span, and logs (Loki) reveal the exact exception.',
  },
  {
    id: 'dec-supply-chain',
    need: 'Stop leaking secrets and shipping critical CVEs to production containers',
    teamScale: 'Growing Team',
    recommendedToolIds: ['trivy-snyk', 'vault-secrets', 'github-actions'],
    avoidToolIds: [],
    reasoning:
      'Scan images/IaC in CI with Trivy, use OIDC in GitHub Actions instead of static keys, and inject runtime secrets via Vault/Secrets Manager.',
  },
];
