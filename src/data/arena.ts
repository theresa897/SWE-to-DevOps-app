import type {
  BadgeDefinition,
  IncidentScenario,
  PipelineChallenge,
  QuizQuestion,
} from '../types/game';

export const PIPELINE_CHALLENGES: readonly PipelineChallenge[] = [
  {
    id: 'pipe-container-ci',
    title: 'Production Container CI/CD Pipeline',
    description:
      'Arrange the stages from `git push` to production deploy so broken code fails fast and vulnerable images never reach prod.',
    xpReward: 180,
    correctOrder: [
      {
        id: 'p1-lint',
        label: '1. Lint, Typecheck & Unit Tests',
        tool: 'GitHub Actions',
        hint: 'Cheapest, fastest check first — reject broken syntax or tests in <60s.',
      },
      {
        id: 'p1-sast',
        label: '2. Secret & SAST Dependency Scan',
        tool: 'Trivy / Snyk',
        hint: 'Catch leaked API keys or critical CVEs before building artifacts.',
      },
      {
        id: 'p1-build',
        label: '3. Multi-Stage Docker Build (Tag by SHA)',
        tool: 'Docker',
        hint: 'Compile minimal non-root image tagged with immutable Git SHA.',
      },
      {
        id: 'p1-scan-img',
        label: '4. Scan Built OCI Image & Push to Registry',
        tool: 'Trivy + GHCR',
        hint: 'Verify OS packages inside the container before publishing to registry.',
      },
      {
        id: 'p1-deploy',
        label: '5. GitOps Manifest Bump & Canary Sync',
        tool: 'Argo CD',
        hint: 'Update SHA tag in GitOps repo and roll out progressively with health checks.',
      },
    ],
    whyThisOrder:
      'Fail-fast pipelines run cheap lint/unit tests first, block secret/CVE leaks before registry push, tag images immutably by Git SHA, and deploy via declarative GitOps.',
  },
  {
    id: 'pipe-terraform-iac',
    title: 'Safe Terraform Cloud Infrastructure Workflow',
    description:
      'Order the steps to safely add a private RDS Postgres subnet without corrupting shared cloud state.',
    xpReward: 170,
    correctOrder: [
      {
        id: 'p2-fmt',
        label: '1. Format & Validate HCL Syntax',
        tool: 'terraform fmt / validate',
        hint: 'Catch syntax typos locally or in the very first CI check.',
      },
      {
        id: 'p2-sec',
        label: '2. Scan IaC for Public Subnets & IAM Wildcards',
        tool: 'Trivy Config / Checkov',
        hint: 'Policy-as-code verifies no public 0.0.0.0/0 DB exposure.',
      },
      {
        id: 'p2-plan',
        label: '3. Acquire State Lock & Post `terraform plan` on PR',
        tool: 'Terraform + Remote Backend',
        hint: 'Generate exact resource diff (`+2 add, 0 destroy`) for peer review.',
      },
      {
        id: 'p2-review',
        label: '4. Peer Approval & Merge to Main',
        tool: 'GitHub PR Review',
        hint: 'Confirm no unintended database destruction appears in the plan.',
      },
      {
        id: 'p2-apply',
        label: '5. Apply Saved Plan via Short-Lived OIDC Role',
        tool: 'terraform apply',
        hint: 'Execute the reviewed diff using ephemeral CI OIDC credentials.',
      },
    ],
    whyThisOrder:
      'Never run `terraform apply` blindly from a laptop or unreviewed PR. Format, policy-scan, preview `plan` in PR with locked remote state, then apply via OIDC on merge.',
  },
  {
    id: 'pipe-incident-response',
    title: 'SEV-1 Production Outage Response Flow',
    description:
      'Order the SRE incident response lifecycle when PagerDuty fires at 3:14 AM.',
    xpReward: 160,
    correctOrder: [
      {
        id: 'p3-triage',
        label: '1. Acknowledge Alert & Verify Blast Radius',
        tool: 'Grafana / Prometheus',
        hint: 'Confirm error rate, affected endpoints, and recent deploy markers.',
      },
      {
        id: 'p3-mitigate',
        label: '2. Mitigate Impact Immediately (Rollback / Flag)',
        tool: 'Argo CD / Feature Flag',
        hint: 'Restore user traffic first instead of debugging live in prod.',
      },
      {
        id: 'p3-investigate',
        label: '3. Trace Root Cause Across Services & Logs',
        tool: 'OpenTelemetry + Loki',
        hint: 'Now that users are healthy, inspect traces and structured logs.',
      },
      {
        id: 'p3-postmortem',
        label: '4. Write Blameless Postmortem & Action Items',
        tool: 'SRE Runbook',
        hint: 'Add automated regression checks/alerts so this failure class cannot recur.',
      },
    ],
    whyThisOrder:
      'Great SREs optimize MTTR: confirm the blast radius, mitigate immediately to protect users, then investigate root cause calmly and build systemic guardrails.',
  },
];

export const INCIDENT_SCENARIOS: readonly IncidentScenario[] = [
  {
    id: 'inc-502-storm',
    title: 'The 3 AM 502 Bad Gateway Storm',
    severity: 'SEV-1',
    service: 'checkout-api (Kubernetes)',
    xpReward: 220,
    steps: [
      {
        situation:
          'Alerts fire: 42% of `/api/checkout` requests return HTTP 502 right after `v2.18.0` rolled out 4 minutes ago.',
        terminalLog:
          '$ kubectl get pods -n prod -l app=checkout-api\nNAME                            READY   STATUS    RESTARTS   AGE\ncheckout-api-6d9f4-k2p1         0/1     Running   0          3m\ncheckout-api-6d9f4-m9x7         0/1     Running   0          3m\ncheckout-api-5b1c2-old1         1/1     Running   0          4d',
        options: [
          {
            label: 'Rollback `checkout-api` immediately via Argo CD / `kubectl rollout undo` to restore service',
            toolUsed: 'Argo CD / kubectl',
            isOptimal: true,
            outcome:
              'Smart! Rolling back restores 100% traffic to the healthy `5b1c2` pods within 25 seconds while you investigate `v2.18.0` safely.',
            nextStepIndex: 1,
          },
          {
            label: 'SSH into worker node and restart Docker daemon',
            toolUsed: 'SSH',
            isOptimal: false,
            outcome:
              'Dangerous! Restarting the node runtime drops ALL healthy pods on that host too. Rollback the bad deploy first!',
            nextStepIndex: 1,
          },
          {
            label: 'Delete the `Service` object and recreate it',
            toolUsed: 'kubectl',
            isOptimal: false,
            outcome:
              'Deleting the Service drops all active DNS & ClusterIP routing, causing 100% outage!',
            nextStepIndex: 1,
          },
        ],
      },
      {
        situation:
          'Traffic is back to 0.01% errors! Now check why `checkout-api-6d9f4-k2p1` stayed `0/1 READY` and caused 502s.',
        terminalLog:
          '$ kubectl describe pod checkout-api-6d9f4-k2p1 -n prod\nEvents:\n  Warning  Unhealthy  Readiness probe failed: Get "http://10.24.3.18:8080/health": dial tcp 10.24.3.18:8080: connect: connection refused\n$ kubectl logs checkout-api-6d9f4-k2p1 -n prod\nServer listening on http://127.0.0.1:8080',
        options: [
          {
            label: 'Fix server bind host from `127.0.0.1` to `0.0.0.0` (and verify readiness probe in staging)',
            toolUsed: 'ss / App Config',
            isOptimal: true,
            outcome:
              'Bullseye! Binding to `127.0.0.1` blocked kubelet health checks and Ingress traffic from reaching the container IP.',
          },
          {
            label: 'Remove the readinessProbe from the Deployment YAML',
            toolUsed: 'Kubernetes YAML',
            isOptimal: false,
            outcome:
              'Removing readinessProbe doesn’t fix `127.0.0.1` binding — it just routes real users into broken pods!',
          },
        ],
      },
    ],
    postmortemTakeaway:
      'Mitigate first via rollback; always bind containerized servers to `0.0.0.0` and keep `readinessProbe` enabled so broken pods never receive user traffic.',
  },
  {
    id: 'inc-oom-db',
    title: 'CrashLoopBackOff & Latency Spike',
    severity: 'SEV-1',
    service: 'orders-worker + postgres',
    xpReward: 220,
    steps: [
      {
        situation:
          'Grafana shows p99 latency hitting 6.5s and `orders-worker` pods restarting repeatedly.',
        terminalLog:
          '$ kubectl get pods -n prod\norders-worker-7c4d-99aa   0/1   CrashLoopBackOff   7 (42s ago)   11m\n$ kubectl describe pod orders-worker-7c4d-99aa -n prod | grep -A3 "Last State"\nLast State:     Terminated\n  Reason:       OOMKilled\n  Exit Code:    137',
        options: [
          {
            label: 'Inspect OpenTelemetry traces & heap usage for unbounded batch loading before blindly raising limits',
            toolUsed: 'OpenTelemetry + Grafana',
            isOptimal: true,
            outcome:
              'Great diagnostic instinct! `OOMKilled` (137) means the worker blew past its memory limit. Let’s check the trace & logs.',
            nextStepIndex: 1,
          },
          {
            label: 'Disable `resources.limits.memory` completely on all cluster pods',
            toolUsed: 'Kubernetes YAML',
            isOptimal: false,
            outcome:
              'Without memory limits, a single leaky pod can starve the entire Linux node kernel and crash neighboring services!',
            nextStepIndex: 1,
          },
        ],
      },
      {
        situation:
          'OTel traces show `fetchAllInvoices()` loaded 450,000 rows into RAM at once during a retry storm.',
        terminalLog:
          '[Loki] level=error service=orders-worker msg="query timeout > 5000ms" trace_id=9f11c8\n[Metrics] pg_stat_activity active_connections=198/200',
        options: [
          {
            label: 'Paginate/stream the SQL query, add connection pool caps, and set backoff jitter on retries',
            toolUsed: 'App Fix + Prometheus',
            isOptimal: true,
            outcome:
              'Solved cleanly! Streaming rows keeps worker RAM flat (~120 MB) and backoff jitter stops thundering-herd DB saturation.',
          },
          {
            label: 'Scale `orders-worker` replicas from 3 to 50 immediately',
            toolUsed: 'HPA',
            isOptimal: false,
            outcome:
              '50 replicas × unthrottled retries will completely exhaust Postgres `max_connections` (200) and worsen the outage!',
          },
        ],
      },
    ],
    postmortemTakeaway:
      'Exit code 137 = OOMKilled. Correlate Kubernetes events with OTel traces and DB metrics — horizontal scaling amplifies database saturation if retries lack backoff.',
  },
  {
    id: 'inc-tf-lock',
    title: 'CI Blocked: Terraform State Lock & Drift',
    severity: 'SEV-2',
    service: 'aws-prod-networking (IaC)',
    xpReward: 190,
    steps: [
      {
        situation:
          'A hotfix firewall PR merged, but GitHub Actions fails with `Error acquiring the state lock`.',
        terminalLog:
          'Error: Error acquiring the state lock\nLock Info:\n  ID:        4a88f1c2-9910-4b22-a111-8d2e110\n  Who:       ci-runner-42\n  Created:   2026-12-12 02:41:09 UTC\n  Operation: OperationTypeApply',
        options: [
          {
            label: 'Verify no CI apply job is actually still running first, then inspect backend & force-unlock only if orphaned',
            toolUsed: 'GitHub Actions + Terraform',
            isOptimal: true,
            outcome:
              'Exactly right! Never run `force-unlock` blindly — if another `apply` is still running, you’ll corrupt `.tfstate`. Confirm `ci-runner-42` crashed first.',
            nextStepIndex: 1,
          },
          {
            label: 'Delete the `terraform.tfstate` file from S3 so Terraform starts fresh',
            toolUsed: 'AWS S3',
            isOptimal: false,
            outcome:
              'Catastrophic! Deleting state makes Terraform forget every VPC, database, and load balancer it manages.',
            nextStepIndex: 1,
          },
        ],
      },
      {
        situation:
          'Confirmed `ci-runner-42` was cancelled mid-run; you unlock safely. Next `terraform plan` unexpectedly wants to modify a Security Group rule.',
        terminalLog:
          '~ resource "aws_security_group" "api" {\n  # someone added port 22 manually in AWS Console!\n  - ingress { from_port = 22, cidr_blocks = ["0.0.0.0/0"] }\n}',
        options: [
          {
            label: 'Check CloudTrail/team chat why port 22 was opened, confirm SSH isn’t needed (use SSM Session Manager), and let Terraform apply remove drift',
            toolUsed: 'Terraform + AWS SSM',
            isOptimal: true,
            outcome:
              'Textbook IaC discipline! You closed an accidental public SSH hole and restored Git/Terraform as the source of truth.',
          },
          {
            label: 'Hardcode `0.0.0.0/0` port 22 into Terraform forever without asking',
            toolUsed: 'Terraform',
            isOptimal: false,
            outcome:
              'Baking an accidental public SSH rule into IaC institutionalizes a major security vulnerability.',
          },
        ],
      },
    ],
    postmortemTakeaway:
      'Verify crashed runs before `terraform force-unlock`, never delete state files, and use IaC drift detection + SSM Session Manager instead of opening SSH port 22.',
  },
];

export const TOOL_BATTLE_QUESTIONS: readonly QuizQuestion[] = [
  {
    id: 'tb-1',
    prompt:
      'Scenario: You need to create an AWS VPC, 3 private subnets, an EKS cluster, and an RDS Postgres instance with PR diff previews. Which tool do you choose?',
    options: ['Terraform / OpenTofu', 'Ansible', 'Docker Compose', 'Grafana'],
    correctIndex: 0,
    explanation:
      'Terraform manages declarative cloud infrastructure lifecycles with `plan` diffs and state tracking. Ansible is for configuring inside existing OS hosts.',
  },
  {
    id: 'tb-2',
    prompt:
      'Scenario: Your team has 25 bare-metal Ubuntu servers that need `fail2ban`, sysctl tuning, and SSH hardening pushed cleanly over SSH.',
    options: ['Kubernetes', 'Ansible', 'Helm', 'Prometheus'],
    correctIndex: 1,
    explanation:
      'Ansible excels at agentless, idempotent configuration management over SSH across existing servers.',
  },
  {
    id: 'tb-3',
    prompt:
      'Scenario: A solo founder wants to run a FastAPI backend, React frontend, and Postgres on a single DigitalOcean VM with zero cluster ops.',
    options: ['Istio + Argo CD + EKS', 'Docker Compose + Caddy', 'HashiCorp Vault + Packer', 'OpenTelemetry Collector'],
    correctIndex: 1,
    explanation:
      'Docker Compose + Caddy gives simple multi-container orchestration and automatic HTTPS on a single host without Kubernetes complexity.',
  },
  {
    id: 'tb-4',
    prompt:
      'Scenario: You want Kubernetes clusters in staging and prod to self-heal whenever someone runs a manual `kubectl edit` and deploy via `git revert`.',
    options: ['Jenkins push script', 'Argo CD (Pull GitOps)', 'Docker Compose', 'curl'],
    correctIndex: 1,
    explanation:
      'Argo CD runs inside the cluster, continuously reconciles Git manifests, and flags or auto-heals configuration drift.',
  },
  {
    id: 'tb-5',
    prompt:
      'Scenario: Every pull request needs to block Docker images that contain CRITICAL fixable OS CVEs or hardcoded AWS keys.',
    options: ['Trivy', 'Grafana', 'Kustomize', 'systemd'],
    correctIndex: 0,
    explanation:
      'Trivy scans container images, filesystems, secrets, and IaC configs quickly in CI with `--exit-code 1` gates.',
  },
  {
    id: 'tb-6',
    prompt:
      'Scenario: A request crosses 4 microservices and takes 4.2 seconds. You need to see which exact service hop or DB query caused the 4s stall.',
    options: ['OpenTelemetry Distributed Tracing', 'Nginx access logs only', 'Terraform state', 'Helm diff'],
    correctIndex: 0,
    explanation:
      'OpenTelemetry propagates a trace context (`traceparent`) across HTTP/RPC boundaries so you see the exact latency waterfall.',
  },
  {
    id: 'tb-7',
    prompt:
      'Scenario: You want to install `ingress-nginx` and `kube-prometheus-stack` into Kubernetes with maintainable versioned `values.yaml` overrides.',
    options: ['Helm', 'Packer', 'ss & dig', 'Ansible'],
    correctIndex: 0,
    explanation:
      'Helm is the standard Kubernetes package manager for installing and upgrading community infrastructure charts.',
  },
  {
    id: 'tb-8',
    prompt:
      'Scenario: A container works locally, fails in staging with `502`, and you want to verify DNS, open listening sockets, and TLS certificate expiry from a debug shell.',
    options: ['dig, ss, and curl -Iv', 'terraform plan', 'k6 load test', 'git rebase'],
    correctIndex: 0,
    explanation:
      '`dig` checks DNS, `ss -tulpn` verifies listening ports (`0.0.0.0` vs `127.0.0.1`), and `curl -Iv` inspects TLS & HTTP headers.',
  },
];

export const BADGE_DEFINITIONS: readonly BadgeDefinition[] = [
  {
    id: 'badge-stage-1',
    name: 'Shell & Net Scout',
    description: 'Cleared Level 1: Linux basics, ports, DNS, and reverse proxies.',
    iconKey: 'terminal',
    conditionLabel: 'Complete Level 1 (Stage 1)',
    stageOrder: 1,
  },
  {
    id: 'badge-stage-2',
    name: 'Artifact Tracker',
    description: 'Cleared Level 2: Clean Git releases, version tags, and secret safety.',
    iconKey: 'git',
    conditionLabel: 'Complete Level 2 (Stage 2)',
    stageOrder: 2,
  },
  {
    id: 'badge-stage-3',
    name: 'Container Smith',
    description: 'Cleared Level 3: Docker layer caching, slim images, and Docker Compose.',
    iconKey: 'container',
    conditionLabel: 'Complete Level 3 (Stage 3)',
    stageOrder: 3,
  },
  {
    id: 'badge-stage-4',
    name: 'Pipeline Architect',
    description: 'Cleared Level 4: Automated CI/CD checks, OIDC auth, and safe rollouts.',
    iconKey: 'workflow',
    conditionLabel: 'Complete Level 4 (Stage 4)',
    stageOrder: 4,
  },
  {
    id: 'badge-stage-5',
    name: 'Declarative Cloud',
    description: 'Cleared Level 5: Terraform state locking, private VPCs, and Ansible.',
    iconKey: 'cloud',
    conditionLabel: 'Complete Level 5 (Stage 5)',
    stageOrder: 5,
  },
  {
    id: 'badge-stage-6',
    name: 'K8s Commander',
    description: 'Cleared Level 6: Kubernetes Pods, probes, Helm, and autoscaling.',
    iconKey: 'server',
    conditionLabel: 'Complete Level 6 (Stage 6)',
    stageOrder: 6,
  },
  {
    id: 'badge-stage-7',
    name: 'SRE Guardian',
    description: 'Cleared Level 7: Observability, DevSecOps scanning, and calm incident triage.',
    iconKey: 'award',
    conditionLabel: 'Complete Level 7 (Stage 7)',
    stageOrder: 7,
  },
  {
    id: 'badge-tool-scholar',
    name: 'Tool Whisperer',
    description: 'Reviewed at least 12 tools in the DevOps Tool Codex to learn when to use each.',
    iconKey: 'compass',
    conditionLabel: 'Review 12 tools in Codex',
  },
  {
    id: 'badge-incident-hero',
    name: '3 AM Responder',
    description: 'Resolved a SEV-1/SEV-2 production incident simulation in the Ops Arena.',
    iconKey: 'shield',
    conditionLabel: 'Resolve 1 Incident scenario',
  },
  {
    id: 'badge-streak-5',
    name: 'Zero-Flake Streak',
    description: 'Answered 5 scenario questions correctly in a row.',
    iconKey: 'flame',
    conditionLabel: 'Reach a 5x answer streak',
  },
];
