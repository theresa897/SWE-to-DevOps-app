import type { RoadmapStage } from '../types/game';

export const ROADMAP_STAGES: readonly RoadmapStage[] = [
  {
    id: 'stage-1',
    order: 1,
    difficulty: 'Beginner',
    title: 'Linux, Shell & Networking Basics',
    badgeTitle: 'Shell & Net Scout',
    summary:
      'Start simple: learn how a server runs your code, how domain names (DNS) reach your app, and how HTTPS works.',
    sweStartingPoint: 'You run apps on your own laptop (localhost:3000) and rarely touch servers.',
    devopsDestination: 'You comfortably check running apps, open ports, DNS names, and web traffic on Linux.',
    accentColor: 'sky',
    steps: [
      {
        id: 's1-linux-processes',
        stageId: 'stage-1',
        stepNumber: 1,
        title: 'How Servers Run Apps (Processes & Permissions)',
        subtitle: 'Understand running programs, simple exit codes, and server logs',
        estimatedMinutes: 15,
        xpReward: 100,
        sweBridge:
          'When you run `npm start` on your laptop, your computer creates a "process" (a running program). On a Linux server, `systemd` is the built-in manager that keeps your app running and restarts it if it crashes.',
        keyConcepts: [
          'Exit codes: 0 means "all good", any other number (like 1) means "something crashed"',
          'Shutdown signals: SIGTERM (15) asks your app politely to finish & close; SIGKILL (9) pulls the plug immediately',
          'File permissions: always run web apps as a normal limited user, never as the super-admin `root` user',
        ],
        whenToApply:
          'When your app refuses to start on a server, prints "Permission Denied", or stops suddenly during an update.',
        toolIds: ['bash-coreutils', 'systemd'],
        commandExample: 'systemctl status api.service && journalctl -u api.service -n 50 --no-pager',
        questions: [
          {
            id: 'q-s1-1a',
            prompt:
              'Your app needs 35 seconds to finish saving data during an update, so the server kills it after 30s. Which signal asks politely first, and which one force-stops it?',
            options: [
              'SIGKILL (9) asks politely first, then SIGTERM (15)',
              'SIGTERM (15) asks for a polite shutdown; SIGKILL (9) force-kills after the timeout',
              'SIGHUP (1) restarts the server automatically',
              'SIGINT (2) saves memory to disk',
            ],
            correctIndex: 1,
            explanation:
              'Servers send SIGTERM first so your code can finish active requests and close database connections cleanly. Only if it takes too long does SIGKILL force-stop it.',
            toolTip: 'Listen for SIGTERM in your app code so updates never cut off users mid-request.',
          },
          {
            id: 'q-s1-1b',
            prompt:
              'An app starts fine when you test it as the admin (`root`) user, but fails with `EACCES` (Permission Denied) when run by `systemd`. What is the safest fix?',
            options: [
              'Switch the server service to run as `root` forever',
              'Run `chmod 777` to give everyone access to the whole `/var` folder',
              'Keep a limited non-root `User=appuser` and give it ownership (`chown`) of only the folders it needs',
              'Turn off OS security features',
            ],
            correctIndex: 2,
            explanation:
              'Giving an app its own limited user means even if a hacker exploits a bug in your app, they cannot take over the whole machine.',
          },
        ],
      },
      {
        id: 's1-networking-dns',
        stageId: 'stage-1',
        stepNumber: 2,
        title: 'Domain Names (DNS), Ports & HTTPS',
        subtitle: 'Check whether an error is a wrong address, closed port, or broken code',
        estimatedMinutes: 20,
        xpReward: 110,
        sweBridge:
          'DNS is like your phone’s Contacts app: it turns a readable name (`api.myapp.com`) into a server IP address. Ports (like `:3000` or `:443`) are apartment numbers on that server.',
        keyConcepts: [
          '127.0.0.1 (private to your machine only) vs 0.0.0.0 (open so other machines/containers can reach your app)',
          'DNS records map names to server IPs; TTL controls how long computers remember that answer',
          'HTTPS (TLS) encrypts traffic using a digital certificate that proves the server is genuine',
        ],
        whenToApply:
          'Whenever a browser or API says "Connection refused", "502 Bad Gateway", or "Invalid SSL certificate".',
        toolIds: ['curl-dig-ss'],
        commandExample: 'ss -tulpn | grep :8080 && dig +short api.example.com && curl -Iv https://api.example.com',
        questions: [
          {
            id: 'q-s1-2a',
            prompt:
              'Your app works when tested inside the same machine (`curl localhost:3000`), but users outside get `Connection refused`. What is the most common beginner mistake?',
            options: [
              'Your HTTPS certificate expired',
              'The app is listening only on `127.0.0.1:3000` (localhost only) instead of `0.0.0.0:3000` (all network interfaces)',
              'DNS TTL is set too low',
              'The server CPU is busy',
            ],
            correctIndex: 1,
            explanation:
              '`127.0.0.1` only accepts connections from inside the exact same machine or container. Listening on `0.0.0.0` lets external traffic reach it.',
          },
          {
            id: 'q-s1-2b',
            prompt:
              'From a terminal, which two simple commands let you check (1) which IP a domain name points to, and (2) the HTTPS certificate & response headers?',
            options: [
              'git log & jq',
              'dig & curl -Iv',
              'htop & df -h',
              'chmod & tar',
            ],
            correctIndex: 1,
            explanation:
              '`dig` looks up the DNS IP address, and `curl -Iv` shows the HTTPS certificate details and HTTP response headers.',
          },
        ],
      },
      {
        id: 's1-reverse-proxy',
        stageId: 'stage-1',
        stepNumber: 3,
        title: 'Reverse Proxies (Your App’s Front Door)',
        subtitle: 'Use Nginx or Caddy to handle HTTPS and route traffic safely',
        estimatedMinutes: 15,
        xpReward: 110,
        sweBridge:
          'Think of a reverse proxy (like Nginx or Caddy) as a smart receptionist sitting in front of your backend code: it handles HTTPS encryption and forwards clean requests to your app on port 3000.',
        keyConcepts: [
          'Let the proxy handle HTTPS (port 443) and forward `X-Forwarded-For` so your app still sees the real user IP',
          'Test config before reloading (`nginx -t && nginx -s reload`) so a typo never takes your site down',
          'Caddy gives automatic HTTPS certificates with almost zero setup for beginners',
        ],
        whenToApply:
          'Whenever putting a Node, Python, or Go web app online with a custom domain and HTTPS.',
        toolIds: ['nginx-caddy', 'curl-dig-ss'],
        commandExample: 'nginx -t && systemctl reload nginx',
        questions: [
          {
            id: 'q-s1-3a',
            prompt:
              'After adding Nginx in front of your backend, your app logs think every single visitor has IP `127.0.0.1`. Why does that happen?',
            options: [
              'Nginx hides cookies by default',
              'Nginx connects locally to your app, so the app needs `X-Forwarded-For` and `X-Forwarded-Proto` headers enabled & trusted',
              'HTTPS removes all IP addresses',
              'You forgot to turn on gzip compression',
            ],
            correctIndex: 1,
            explanation:
              'Because Nginx talks to your app over localhost, your app sees Nginx’s local IP unless Nginx passes along `X-Forwarded-*` headers.',
          },
          {
            id: 'q-s1-3b',
            prompt:
              'You want free automatic HTTPS certificates from Let’s Encrypt for a small project with the simplest possible config file. Which tool should you pick?',
            options: ['Caddy', 'systemd', 'Prometheus', 'Terraform'],
            correctIndex: 0,
            explanation:
              'Caddy automatically fetches and renews Let’s Encrypt HTTPS certificates right out of the box.',
          },
        ],
      },
    ],
  },
  {
    id: 'stage-2',
    order: 2,
    difficulty: 'Beginner',
    title: 'Clean Releases, Versions & Secret Safety',
    badgeTitle: 'Artifact Tracker',
    summary:
      'Learn how teams ship code daily without merge conflicts, version builds clearly, and keep passwords out of Git.',
    sweStartingPoint: 'You push code to Git and maybe copy files or `.env` manually to a server.',
    devopsDestination: 'Every release is cleanly versioned, built once, and never exposes API keys or passwords.',
    accentColor: 'indigo',
    steps: [
      {
        id: 's2-trunk-semver',
        stageId: 'stage-2',
        stepNumber: 1,
        title: 'Small Releases, Feature Flags & Version Numbers',
        subtitle: 'Ship small updates safely without giant stressful release branches',
        estimatedMinutes: 15,
        xpReward: 100,
        sweBridge:
          'Semantic Versioning (`MAJOR.MINOR.PATCH`, like `1.4.2`) tells everyone instantly if a release is a tiny bugfix (`PATCH`), new feature (`MINOR`), or breaking change (`MAJOR`).',
        keyConcepts: [
          'Merge small pull requests often to `main`; hide unfinished features behind simple on/off feature flags',
          'Conventional Commits (`feat:`, `fix:`) make automatic version numbers & changelogs easy',
          'Build once, promote everywhere: test the exact same build in staging before sending it to production',
        ],
        whenToApply:
          'When teams get stuck in merge conflicts or wonder why code worked in staging but broke in production.',
        toolIds: ['git-hooks-conventional'],
        commandExample: 'git tag -a v1.4.0 -m "release: v1.4.0" && git push origin v1.4.0',
        questions: [
          {
            id: 'q-s2-1a',
            prompt:
              'Why is "build once, then promote that exact same build from staging to production" a core DevOps habit?',
            options: [
              'It deletes old test logs to save space',
              'Rebuilding again for production could download a slightly newer library version and break things after staging passed',
              'Servers cannot build code on Fridays',
              'It removes the need for environment settings',
            ],
            correctIndex: 1,
            explanation:
              'Building once guarantees the exact tested code and dependencies you verified in staging are what users get in production.',
          },
          {
            id: 'q-s2-1b',
            prompt:
              'You want to merge unfinished checkout code into `main` today without turning it on for customers yet. What simple technique lets you do that?',
            options: [
              'Keep a separate branch unmerged for 6 weeks',
              'Feature flags (a runtime true/false toggle)',
              'Comment out the code before committing',
              'Force-push directly to production',
            ],
            correctIndex: 1,
            explanation:
              'Feature flags keep `main` clean and integrated while keeping unfinished features hidden until you flip the switch.',
          },
        ],
      },
      {
        id: 's2-oci-registries',
        stageId: 'stage-2',
        stepNumber: 2,
        title: 'Build Storage (Registries) & Unique Tags',
        subtitle: 'Why deploying `:latest` causes surprises — use unique version tags instead',
        estimatedMinutes: 15,
        xpReward: 110,
        sweBridge:
          'Just like `npm` stores JavaScript packages, a Container Registry (like GitHub Container Registry or AWS ECR) stores packaged snapshots of your app ready to run anywhere.',
        keyConcepts: [
          'Avoid `:latest` in production because its contents change whenever someone pushes a new build',
          'Tag builds with the Git commit ID (`sha-4c91f2a`) or version (`v1.4.0`) so rollbacks are 100% predictable',
          'Set cleanup rules so old unused builds don’t pile up storage bills',
        ],
        whenToApply:
          'Whenever saving compiled apps or container images to deploy to staging or production.',
        toolIds: ['oci-registry'],
        commandExample: 'docker push ghcr.io/acme/billing:sha-4c91f2a',
        questions: [
          {
            id: 'q-s2-2a',
            prompt:
              'Two servers both say they are running `my-api:latest`, yet one runs yesterday’s code and one runs today’s code. Why?',
            options: [
              'Servers encrypt `:latest` differently',
              '`:latest` is just a nickname that got overwritten by a newer push, so an older server kept yesterday’s copy while a newer one downloaded today’s',
              '`:latest` ignores environment variables',
              '`:latest` randomizes port numbers',
            ],
            correctIndex: 1,
            explanation:
              'Because `:latest` changes over time, you can’t tell which version is running. Always deploy with an exact Git SHA or version tag.',
          },
          {
            id: 'q-s2-2b',
            prompt:
              'Which build tag makes it easiest to trace a running server back to the exact Git commit that created it?',
            options: [
              '`prod`',
              '`latest`',
              '`sha-9f8e7d6` (Git commit ID)',
              '`stable`',
            ],
            correctIndex: 2,
            explanation:
              'Using the Git commit SHA links every running deployment directly back to the exact code change in Git.',
          },
        ],
      },
      {
        id: 's2-env-config',
        stageId: 'stage-2',
        stepNumber: 3,
        title: 'Keeping Passwords & `.env` Secrets Safe',
        subtitle: 'Separate code from config and never commit API keys to Git',
        estimatedMinutes: 15,
        xpReward: 110,
        sweBridge:
          'Code is the same in dev, staging, and prod; only settings (like `DATABASE_URL` and API keys) change via environment variables at startup.',
        keyConcepts: [
          'Keep `.env` files in `.gitignore` so personal or production keys never enter Git',
          'Never bake passwords into build files — pass them in at runtime when the app starts',
          'Use automated secret scanners in Git/CI to catch accidental key commits early',
        ],
        whenToApply:
          'On every project before sharing a repo or building your first container.',
        toolIds: ['vault-secrets', 'trivy-snyk'],
        commandExample: 'trivy fs --scanners secret .',
        questions: [
          {
            id: 'q-s2-3a',
            prompt:
              'You accidentally pushed an AWS key in `.env` to GitHub, then deleted it in the next commit. Is the key safe now?',
            options: [
              'Yes, the latest commit no longer has the file',
              'No — anyone can still read the older commit in Git history; revoke and rotate the key right away',
              'Yes, if you rename the file',
              'Only if the repo is starred',
            ],
            correctIndex: 1,
            explanation:
              'Git remembers every past commit. Once a secret is pushed, immediately disable/rotate that key in your cloud dashboard.',
          },
          {
            id: 'q-s2-3b',
            prompt:
              'Why shouldn’t you pass database passwords inside a Dockerfile `ARG` during image build?',
            options: [
              '`ARG` only accepts numbers',
              'Anyone who inspects the built image (`docker history`) can read `ARG` values saved in the layers',
              'Docker rejects passwords in `ARG`',
              '`ARG` slows down HTTP responses',
            ],
            correctIndex: 1,
            explanation:
              'Build arguments remain visible in image metadata. Inject sensitive credentials only when the container actually runs.',
          },
        ],
      },
    ],
  },
  {
    id: 'stage-3',
    order: 3,
    difficulty: 'Intermediate',
    title: 'Containers & Runtime Isolation',
    badgeTitle: 'Container Smith',
    summary:
      'Package software deterministically with Docker, shrink images by 90% with multi-stage builds, and wire local stacks.',
    sweStartingPoint: 'You install Node/Python/Postgres directly on your laptop and debug version mismatches.',
    devopsDestination: 'You ship slim, non-root OCI images and spin up full multi-service stacks in seconds.',
    accentColor: 'emerald',
    steps: [
      {
        id: 's3-dockerfile-cache',
        stageId: 'stage-3',
        stepNumber: 1,
        title: 'Dockerfiles & Layer Caching',
        subtitle: 'Write fast, reproducible container builds that don’t re-install deps every edit',
        estimatedMinutes: 20,
        xpReward: 120,
        sweBridge:
          'Docker layers work like memoized pure functions: if `package-lock.json` hasn’t changed, `npm ci` is cached.',
        keyConcepts: [
          'Order instructions from least-frequently changed (`package.json`) to most (`COPY . .`)',
          'Use `.dockerignore` so `node_modules`, `.git`, and `.env` never enter the build context',
          'Linux namespaces (isolation) + cgroups (CPU/RAM limits)',
        ],
        whenToApply:
          'Every time you containerize an app and want 10-second CI rebuilds instead of 5-minute full installs.',
        toolIds: ['docker'],
        commandExample: 'docker build -t api:sha-123 . && docker run --rm -p 8080:8080 api:sha-123',
        questions: [
          {
            id: 'q-s3-1a',
            prompt:
              'Your Docker build takes 4 minutes on every single 1-line TypeScript edit because `npm ci` re-runs every time. What’s wrong with the Dockerfile?',
            contextCode: 'COPY . .\nRUN npm ci\nRUN npm run build',
            options: [
              'Docker cannot cache `RUN` commands',
              '`COPY . .` invalidates the cache on any code edit before `RUN npm ci`; copy `package*.json` first',
              'You need Kubernetes to cache npm packages',
              'Alpine Linux disables layer caching',
            ],
            correctIndex: 1,
            explanation:
              'Copy `package.json` and `package-lock.json` first, run `npm ci`, and only then `COPY . .`. That keeps `npm ci` cached across code-only edits.',
          },
          {
            id: 'q-s3-1b',
            prompt:
              'Why is a `.dockerignore` file critical in a Node/React or Python project?',
            options: [
              'It compiles TypeScript faster',
              'It prevents sending huge `.git` and local `node_modules` or `.env` files to the Docker daemon',
              'It automatically pushes images to Docker Hub',
              'It replaces `package-lock.json`',
            ],
            correctIndex: 1,
            explanation:
              'Without `.dockerignore`, `COPY . .` can overwrite container binaries with host OS `node_modules` and leak local `.env` files.',
          },
        ],
      },
      {
        id: 's3-multistage-hardening',
        stageId: 'stage-3',
        stepNumber: 2,
        title: 'Multi-Stage, Distroless & Non-Root',
        subtitle: 'Shrink a 1.1 GB image down to 45 MB with zero compilers or shells in prod',
        estimatedMinutes: 20,
        xpReward: 130,
        sweBridge:
          'Compile with TypeScript/Go/Vite in a `builder` stage, then copy only `dist/` into a tiny runtime stage.',
        keyConcepts: [
          'Multi-stage `FROM ... AS build` + `COPY --from=build`',
          'Distroless / Alpine runtime base images for minimal CVE surface',
          'Adding `USER nonroot` so container escapes don’t get root privileges',
        ],
        whenToApply:
          'Any production container image — faster pulls, lower registry costs, and far fewer security CVEs.',
        toolIds: ['docker', 'trivy-snyk'],
        commandExample: 'docker images api --format "{{.Repository}}:{{.Tag}} -> {{.Size}}"',
        questions: [
          {
            id: 'q-s3-2a',
            prompt:
              'A Trivy scan reports 140 CVEs in your Go/React container because `gcc`, `curl`, and `npm` are still inside the final image. How do you eliminate them?',
            options: [
              'Suppress Trivy warnings in CI',
              'Use a multi-stage Dockerfile copying only the compiled binary/dist into a `distroless` or minimal runtime image',
              'Run `apt-get upgrade` inside the running container daily',
              'Switch to `:latest` tags',
            ],
            correctIndex: 1,
            explanation:
              'Multi-stage builds discard build toolchains completely, shipping only the runtime artifact with drastically smaller attack surface.',
          },
          {
            id: 'q-s3-2b',
            prompt:
              'Why do security teams ask for `USER 10001` (non-root) inside production Dockerfiles?',
            options: [
              'Root users cannot bind ports above 1024',
              'If an RCE vulnerability is exploited inside the app, running non-root limits OS & kernel escape impact',
              'Docker Compose refuses root containers',
              'It doubles available RAM',
            ],
            correctIndex: 1,
            explanation:
              'Defense-in-depth: never give an internet-facing process UID 0 inside a container.',
          },
        ],
      },
      {
        id: 's3-docker-compose',
        stageId: 'stage-3',
        stepNumber: 3,
        title: 'Docker Compose & Healthchecks',
        subtitle: 'Know when Compose is all you need vs when to graduate to Kubernetes',
        estimatedMinutes: 15,
        xpReward: 120,
        sweBridge:
          'Compose gives you an isolated virtual DNS network where `api` talks to `http://postgres:5432` by service name.',
        keyConcepts: [
          'Service DNS discovery, named volumes for DB persistence, and `.env` substitution',
          '`healthcheck` + `depends_on: condition: service_healthy` so APIs wait for Postgres',
          'Compose vs Kubernetes trade-off (single host simplicity vs multi-node resilience)',
        ],
        whenToApply:
          'Local dev environments, CI integration test suites, and small single-server deployments.',
        toolIds: ['docker-compose', 'docker'],
        commandExample: 'docker compose up -d --wait && docker compose logs -f api',
        questions: [
          {
            id: 'q-s3-3a',
            prompt:
              'Your API container crashes 2 seconds after `docker compose up` because Postgres is still initializing, even with `depends_on: [db]`. What fixes this cleanly?',
            options: [
              'Add `sleep 60` to your React frontend',
              'Define a `healthcheck` (`pg_isready`) on `db` and use `condition: service_healthy` (plus app retry logic)',
              'Migrate immediately to a 5-node Istio Kubernetes cluster',
              'Hardcode the host IP address',
            ],
            correctIndex: 1,
            explanation:
              '`depends_on` alone only waits for container start, not DB readiness. `service_healthy` + app startup retries solve the race.',
          },
          {
            id: 'q-s3-3b',
            prompt:
              'A 3-person startup wants to run a Next.js + FastAPI + Postgres stack on one reliable VM with minimal ops overhead. Which tool fits best?',
            options: ['Docker Compose', 'Istio + ArgoCD + 3-region EKS', 'Packer + Ansible Tower', 'OpenTelemetry Collector'],
            correctIndex: 0,
            explanation:
              'Don’t over-engineer! Docker Compose (or a managed PaaS) keeps ops overhead near zero until multi-node scale truly demands Kubernetes.',
          },
        ],
      },
    ],
  },
  {
    id: 'stage-4',
    order: 4,
    difficulty: 'Intermediate',
    title: 'CI/CD Automation & Safe Delivery',
    badgeTitle: 'Pipeline Architect',
    summary:
      'Automate testing, security gates, OIDC cloud auth, and zero-downtime Blue/Green or Canary releases.',
    sweStartingPoint: 'You run `npm test` locally and manually trigger deploys.',
    devopsDestination: 'Every PR is verified automatically, and production deploys via GitOps with instant rollbacks.',
    accentColor: 'amber',
    steps: [
      {
        id: 's4-ci-gates',
        stageId: 'stage-4',
        stepNumber: 1,
        title: 'CI Pipelines, Caching & OIDC Auth',
        subtitle: 'Fast feedback loops without static cloud API keys in CI secrets',
        estimatedMinutes: 20,
        xpReward: 130,
        sweBridge:
          'Think of CI as a deterministic state machine triggered by PR events, failing fast on cheap checks before expensive builds.',
        keyConcepts: [
          'Fail-fast ordering: Lint/Typecheck -> Unit Tests -> SAST/Secret Scan -> Container Build',
          'Short-lived OIDC tokens instead of long-lived `AWS_ACCESS_KEY_ID` secrets',
          'Concurrency cancellation on rapid PR pushes to save runner minutes',
        ],
        whenToApply:
          'On every repository from day one to keep `main` always green and deployable.',
        toolIds: ['github-actions', 'gitlab-ci'],
        commandExample: 'gh run watch --exit-status',
        questions: [
          {
            id: 'q-s4-1a',
            prompt:
              'Why is OIDC federation (`id-token: write`) preferred over storing `AWS_ACCESS_KEY_ID` in GitHub Actions secrets?',
            options: [
              'OIDC makes Docker builds 10x smaller',
              'OIDC issues short-lived, branch-scoped tokens automatically so no static cloud keys can leak or go stale',
              'GitHub Actions blocks AWS keys after 2025',
              'OIDC bypasses IAM permissions completely',
            ],
            correctIndex: 1,
            explanation:
              'With OIDC, AWS/GCP trusts signed JWTs from GitHub for that single workflow run and repo/branch — zero static keys to rotate.',
          },
          {
            id: 'q-s4-1b',
            prompt:
              'Which CI pipeline ordering gives developers the fastest feedback at the lowest compute cost?',
            options: [
              'Build & push Docker image -> Run ESLint -> Run unit tests',
              'Lint & typecheck -> Unit tests -> Security scan -> Build & push image',
              'Deploy to prod -> Run unit tests -> Lint',
              'Run end-to-end Cypress suite before checking syntax',
            ],
            correctIndex: 1,
            explanation:
              'Run cheap, fast checks (lint, unit tests) first so broken PRs fail in 30 seconds instead of wasting 6 minutes building Docker images.',
          },
        ],
      },
      {
        id: 's4-rollout-strategies',
        stageId: 'stage-4',
        stepNumber: 2,
        title: 'Rolling, Blue/Green & Canary Deploys',
        subtitle: 'Eliminate downtime and cap blast radius when shipping new versions',
        estimatedMinutes: 20,
        xpReward: 140,
        sweBridge:
          'Like A/B testing your backend: send 5% of real traffic to v2, watch error metrics, then promote or abort.',
        keyConcepts: [
          'Rolling update (gradual pod replacement with readiness probes)',
          'Blue/Green (two full stacks, instant load-balancer cutover & instant rollback)',
          'Canary (progressive 5% -> 25% -> 100% traffic shift gated by error rate)',
        ],
        whenToApply:
          'Whenever deploying customer-facing APIs where even 30 seconds of downtime or a bad release hurts users.',
        toolIds: ['github-actions', 'argocd', 'istio-linkerd'],
        commandExample: 'kubectl argo rollouts status checkout-api --watch',
        questions: [
          {
            id: 'q-s4-2a',
            prompt:
              'You are shipping a risky rewrite of your payment pricing engine and want to expose only 5% of production traffic first with automatic rollback if 5xx errors rise. Which strategy fits?',
            options: [
              'Recreate (kill v1 completely, then boot v2)',
              'Canary deployment',
              'Manual SSH `git pull` on all nodes',
              'Single-pod rolling update with no health check',
            ],
            correctIndex: 1,
            explanation:
              'Canary releases limit blast radius to a tiny slice of traffic and halt/rollback automatically if SLOs degrade.',
          },
          {
            id: 'q-s4-2b',
            prompt:
              'Why is a database `DROP COLUMN` migration dangerous during a zero-downtime Blue/Green or Rolling deploy?',
            options: [
              'SQL databases forbid dropping columns in containers',
              'Old v1 instances still running during the cutover will crash querying the dropped column; use expand-and-contract migrations',
              'Blue/Green deletes the database',
              'Docker strips SQL migrations',
            ],
            correctIndex: 1,
            explanation:
              'Always make DB migrations backward-compatible with v1 (expand first, deploy v2, then drop old columns in a later deploy).',
          },
        ],
      },
      {
        id: 's4-gitops-cd',
        stageId: 'stage-4',
        stepNumber: 3,
        title: 'Push CD vs Pull GitOps (Argo CD)',
        subtitle: 'Understand why modern Kubernetes teams pull state from Git',
        estimatedMinutes: 15,
        xpReward: 140,
        sweBridge:
          'Push CD is CI running `kubectl apply`. Pull GitOps is an in-cluster controller watching Git like React reconciles state.',
        keyConcepts: [
          'CI builds & updates image tag in a config repo; Argo CD syncs cluster to match Git',
          'Self-healing against manual `kubectl edit` drift',
          'Cluster-admin credentials stay inside the cluster, never in external CI',
        ],
        whenToApply:
          'Multi-environment Kubernetes clusters needing auditability, drift detection, and easy `git revert` rollbacks.',
        toolIds: ['argocd', 'github-actions'],
        commandExample: 'argocd app sync checkout-prod --prune',
        questions: [
          {
            id: 'q-s4-3a',
            prompt:
              'What is the key security and reliability advantage of Pull-based GitOps (Argo CD) over Push-based `kubectl apply` from CI?',
            options: [
              'Argo CD eliminates the need for Dockerfiles',
              'CI doesn’t need cluster-admin credentials, and Argo CD continuously detects & heals manual cluster drift',
              'Argo CD compiles Go binaries faster',
              'It removes the need for Git repositories',
            ],
            correctIndex: 1,
            explanation:
              'Pull-based GitOps keeps cluster credentials internal and ensures Git remains the single source of truth.',
          },
          {
            id: 'q-s4-3b',
            prompt:
              'Would you deploy a static marketing site on Cloudflare Pages or AWS Lambda using Argo CD?',
            options: [
              'Yes, Argo CD manages everything',
              'No — Argo CD is specifically for Kubernetes clusters; use native CI/CD deploy steps for static sites or serverless',
              'Only if wrapped in Ansible',
              'Only with Terraform state locking',
            ],
            correctIndex: 1,
            explanation:
              'Use the right tool for the target runtime: Argo CD excels for Kubernetes manifests, not non-K8s PaaS targets.',
          },
        ],
      },
    ],
  },
  {
    id: 'stage-5',
    order: 5,
    difficulty: 'Advanced',
    title: 'Cloud & Infrastructure as Code (IaC)',
    badgeTitle: 'IaC Provisioner',
    summary:
      'Replace error-prone cloud console clicks with versioned Terraform state, VPC isolation, and Ansible config.',
    sweStartingPoint: 'You click around AWS/GCP Console to spin up a server and database.',
    devopsDestination: 'Your entire cloud topology is peer-reviewed in PRs via `terraform plan` and locked remote state.',
    accentColor: 'violet',
    steps: [
      {
        id: 's5-terraform-state',
        stageId: 'stage-5',
        stepNumber: 1,
        title: 'Declarative IaC & Remote State Locking',
        subtitle: 'Understand Terraform `plan` / `apply`, state files, and why local state breaks teams',
        estimatedMinutes: 20,
        xpReward: 140,
        sweBridge:
          'Terraform’s `.tfstate` is like a virtual DOM snapshot mapping your `.tf` code to real AWS/GCP resource IDs.',
        keyConcepts: [
          'Declarative provisioning (`terraform plan` -> review diff -> `terraform apply`)',
          'Remote state backend (S3/GCS) with state locking so two engineers don’t corrupt infra concurrently',
          'Terraform/OpenTofu/Pulumi (infra lifecycle) vs Ansible (in-VM OS config)',
        ],
        whenToApply:
          'Whenever provisioning cloud resources (VPCs, subnets, DBs, IAM, K8s clusters) beyond toy experiments.',
        toolIds: ['terraform', 'ansible'],
        commandExample: 'terraform fmt -check && terraform validate && terraform plan -out=tfplan',
        questions: [
          {
            id: 'q-s5-1a',
            prompt:
              'Two engineers run `terraform apply` at the exact same moment using a local `terraform.tfstate` file committed to Git. What goes wrong?',
            options: [
              'Terraform automatically merges both applies safely',
              'Race condition & state divergence: duplicate cloud resources or lost state tracking; use a locked remote backend',
              'AWS deletes the VPC automatically',
              'Terraform switches to Ansible mode',
            ],
            correctIndex: 1,
            explanation:
              'State locking in a shared remote backend (S3/GCS) ensures only one `apply` mutates infrastructure state at a time, and keeps secrets out of Git.',
          },
          {
            id: 'q-s5-1b',
            prompt:
              'You need to create a new AWS VPC, managed RDS Postgres, and EKS cluster, AND configure `fail2ban` + custom sysctl rules inside 10 legacy Ubuntu VMs. Which tool combo is idiomatic?',
            options: [
              'Bash for cloud VPC, Kubernetes for legacy VMs',
              'Terraform to provision cloud infra + Ansible (or Packer) to configure OS internals on the VMs',
              'Docker Compose for both',
              'Prometheus for provisioning and Grafana for SSH',
            ],
            correctIndex: 1,
            explanation:
              'Terraform owns declarative cloud resource lifecycles; Ansible/Packer owns OS-level configuration inside VMs.',
          },
        ],
      },
      {
        id: 's5-vpc-iam',
        stageId: 'stage-5',
        stepNumber: 2,
        title: 'VPC Subnets, Firewalls & Least-Privilege IAM',
        subtitle: 'Keep databases off the public internet and eliminate wildcard `*` permissions',
        estimatedMinutes: 20,
        xpReward: 150,
        sweBridge:
          'Public subnets are your DMZ (Load Balancers); private subnets are your internal LAN (APIs + DBs).',
        keyConcepts: [
          'Public vs Private subnets, Route Tables, and NAT Gateways for outbound patches',
          'Security Groups (stateful allowlists) referencing other Security Groups instead of `0.0.0.0/0`',
          'IAM Roles / Service Accounts scoped to exact actions & resource ARNs',
        ],
        whenToApply:
          'Designing any cloud network before putting customer data in a cloud database.',
        toolIds: ['cloud-iam-vpc', 'terraform'],
        commandExample: 'aws sts get-caller-identity && aws ec2 describe-security-groups',
        questions: [
          {
            id: 'q-s5-2a',
            prompt:
              'Where should your managed PostgreSQL database live in a cloud VPC, and which inbound rule should its Security Group allow?',
            options: [
              'Public subnet, `0.0.0.0/0` on port 5432 with a strong password',
              'Private subnet, inbound port 5432 allowed ONLY from the backend API Security Group',
              'Public subnet with SSH port 22 open to the world',
              'Inside the browser bundle',
            ],
            correctIndex: 1,
            explanation:
              'Databases never need public IPs. Private subnets + Security Group-to-Security Group rules block internet scanners completely.',
          },
          {
            id: 'q-s5-2b',
            prompt:
              'Your image-upload microservice only needs to write objects to `s3://user-uploads`. Which IAM policy follows least privilege?',
            options: [
              '`AdministratorAccess` for fast shipping',
              '`s3:*` on `Resource: "*"`',
              '`s3:PutObject` scoped strictly to `arn:aws:s3:::user-uploads/*`',
              'Embed personal admin keys in `.env`',
            ],
            correctIndex: 2,
            explanation:
              'Scope both the IAM `Action` (`s3:PutObject`) and `Resource` ARN so an SSRF or compromise cannot read billing or delete buckets.',
          },
        ],
      },
      {
        id: 's5-ansible-packer',
        stageId: 'stage-5',
        stepNumber: 3,
        title: 'Configuration Management vs Immutable Baking',
        subtitle: 'Choose between Ansible playbooks and Packer golden images',
        estimatedMinutes: 15,
        xpReward: 130,
        sweBridge:
          'Mutable config (Ansible) mutates running VMs in place; immutable baking (Packer) works like building a Docker image for VMs.',
        keyConcepts: [
          'Idempotency in Ansible: running a playbook twice yields the same end state',
          'When to bake with Packer (autoscaling fleets needing fast boot)',
          'Avoiding configuration drift ("snowflake servers")',
        ],
        whenToApply:
          'When managing VMs, hybrid servers, or custom hardened base images.',
        toolIds: ['ansible', 'packer'],
        commandExample: 'ansible-playbook -i inventory/prod.ini site.yml --check --diff',
        questions: [
          {
            id: 'q-s5-3a',
            prompt:
              'Your VM autoscaling group takes 9 minutes to boot new instances during traffic spikes because cloud-init runs `apt-get install` and compiles dependencies at startup. What solves this?',
            options: [
              'Pre-bake a golden VM image using HashiCorp Packer (with Ansible) so instances boot ready in ~30 seconds',
              'Disable autoscaling',
              'Run `terraform destroy` on idle hours',
              'Switch from YAML to JSON',
            ],
            correctIndex: 0,
            explanation:
              'Baking dependencies into a golden image with Packer eliminates slow, brittle runtime package installs during scale-out.',
          },
          {
            id: 'q-s5-3b',
            prompt:
              'What makes an Ansible module "idempotent"?',
            options: [
              'It runs twice as fast on ARM CPUs',
              'Running it repeatedly converges the server to the desired state without duplicating lines or failing if already configured',
              'It deletes all logs after running',
              'It requires a Kubernetes cluster',
            ],
            correctIndex: 1,
            explanation:
              'Unlike naive `echo "line" >> file` bash scripts, idempotent Ansible tasks check current state and only apply needed changes.',
          },
        ],
      },
    ],
  },
  {
    id: 'stage-6',
    order: 6,
    difficulty: 'Advanced',
    title: 'Kubernetes Orchestration & Scaling',
    badgeTitle: 'K8s Commander',
    summary:
      'Schedule multi-node resilient workloads, configure readiness/liveness probes, Helm/Kustomize, and autoscaling.',
    sweStartingPoint: 'You’ve run single-host Docker Compose and heard Kubernetes is intimidating.',
    devopsDestination: 'You read `kubectl describe` events fluently and build self-healing, autoscaled deployments.',
    accentColor: 'cyan',
    steps: [
      {
        id: 's6-pods-deployments',
        stageId: 'stage-6',
        stepNumber: 1,
        title: 'Pods, Deployments, Services & Ingress',
        subtitle: 'Map Kubernetes primitives to classic backend concepts',
        estimatedMinutes: 25,
        xpReward: 150,
        sweBridge:
          'Pod = ephemeral process instance; Deployment = ReplicaSet supervisor; Service = stable internal DNS + LB; Ingress = L7 reverse proxy.',
        keyConcepts: [
          'Why Pods are disposable (never SSH in to fix state)',
          'ClusterIP (internal) vs LoadBalancer vs Ingress / Gateway API',
          'Resource `requests` (scheduling guarantee) vs `limits` (OOMKill ceiling)',
        ],
        whenToApply:
          'Operating multi-node containerized workloads where high availability and automated rescheduling matter.',
        toolIds: ['kubernetes'],
        commandExample: 'kubectl get pods -A && kubectl describe pod api-7d9f -n prod',
        questions: [
          {
            id: 'q-s6-1a',
            prompt:
              'A Pod enters `CrashLoopBackOff` with `Last State: Terminated (Reason: OOMKilled, Exit Code 137)`. What happened?',
            options: [
              'DNS failed to resolve',
              'The container exceeded its memory `limit` and the Linux kernel OOM killer terminated it',
              'The Ingress TLS certificate expired',
              'Helm template syntax was invalid',
            ],
            correctIndex: 1,
            explanation:
              'Exit code 137 (`128 + 9 SIGKILL`) with `OOMKilled` means memory usage hit `resources.limits.memory`. Profile for leaks or adjust limits.',
          },
          {
            id: 'q-s6-1b',
            prompt:
              'Your backend microservice only needs to be called by the API Gateway inside the same Kubernetes cluster — never from the public internet. Which Service type should you use?',
            options: ['LoadBalancer', 'NodePort', 'ClusterIP', 'ExternalName'],
            correctIndex: 2,
            explanation:
              '`ClusterIP` exposes an internal cluster-only virtual IP and DNS name (`svc.namespace.svc.cluster.local`), keeping internal APIs private.',
          },
        ],
      },
      {
        id: 's6-probes-hpa',
        stageId: 'stage-6',
        stepNumber: 2,
        title: 'Probes, Graceful Shutdown & HPA',
        subtitle: 'Zero dropped requests during deployments and traffic bursts',
        estimatedMinutes: 20,
        xpReward: 150,
        sweBridge:
          'Readiness probes tell the load balancer "send me traffic now"; Liveness probes say "restart me, I am deadlocked".',
        keyConcepts: [
          'ReadinessProbe vs LivenessProbe vs StartupProbe (never put DB checks in Liveness!)',
          'HorizontalPodAutoscaler (HPA) scaling replicas on CPU/memory or custom RPS metrics',
          'PodDisruptionBudgets (PDB) protecting availability during node upgrades',
        ],
        whenToApply:
          'Every production Kubernetes Deployment — probes prevent 502s during deploys and cascading restarts.',
        toolIds: ['kubernetes', 'k6-chaos'],
        commandExample: 'kubectl get hpa -n prod && kubectl get pdb -n prod',
        questions: [
          {
            id: 'q-s6-2a',
            prompt:
              'Your `livenessProbe` queries PostgreSQL (`SELECT 1`). When Postgres slows down for 10 seconds, Kubernetes restarts ALL 20 API pods simultaneously, causing a total outage. Why?',
            options: [
              'Liveness probes should only check if the app process itself is wedged; dependency checks belong in `readinessProbe`',
              'Postgres blocks Kubernetes API calls',
              'HPA scaled pods to zero',
              'ClusterIP dropped packets',
            ],
            correctIndex: 0,
            explanation:
              'Failing a `livenessProbe` triggers a container restart (making a DB hiccup worse via cold-start storms). Fail `readinessProbe` to pause traffic without restarting!',
          },
          {
            id: 'q-s6-2b',
            prompt:
              'Which Kubernetes resource ensures at least 2 replicas of your auth service stay running while nodes are drained for OS patching?',
            options: [
              'ConfigMap',
              'PodDisruptionBudget (PDB)',
              'DaemonSet',
              'CronJob',
            ],
            correctIndex: 1,
            explanation:
              'A `PodDisruptionBudget` (`minAvailable: 2`) blocks voluntary node drains from taking down too many replicas at once.',
          },
        ],
      },
      {
        id: 's6-helm-kustomize-mesh',
        stageId: 'stage-6',
        stepNumber: 3,
        title: 'Helm, Kustomize & Service Mesh Trade-offs',
        subtitle: 'Manage multi-environment manifests without drowning in YAML',
        estimatedMinutes: 20,
        xpReward: 140,
        sweBridge:
          'Helm is like parameterized package templates (`npm`); Kustomize is like clean inheritance overlays; Service Mesh is sidecar networking.',
        keyConcepts: [
          'Helm for installing vendor charts (Prometheus, ingress-nginx) and parameterized releases',
          'Kustomize (`kubectl apply -k`) for clean team-owned dev/staging/prod patches',
          'When a Service Mesh (Linkerd/Istio) is worth the complexity vs overkill',
        ],
        whenToApply:
          'Once you maintain manifests across dev, staging, and prod clusters.',
        toolIds: ['helm', 'kustomize', 'istio-linkerd'],
        commandExample: 'helm diff upgrade api ./chart -f values-prod.yaml',
        questions: [
          {
            id: 'q-s6-3a',
            prompt:
              'You want to install Prometheus + Grafana + Alertmanager cleanly onto a Kubernetes cluster with community-maintained defaults. Which tool is best?',
            options: [
              'Write 40 raw YAML files by hand',
              'Helm (`kube-prometheus-stack` chart)',
              'Docker Compose',
              'Bash `sed` replacements',
            ],
            correctIndex: 1,
            explanation:
              'Helm excels at installing and upgrading complex off-the-shelf Kubernetes stacks with versioned `values.yaml` overrides.',
          },
          {
            id: 'q-s6-3b',
            prompt:
              'A team with 3 internal microservices wants simpler Kubernetes YAML across staging and prod, with no heavy template syntax. What should they reach for before adopting a Service Mesh?',
            options: [
              'Istio + Envoy + Custom Operators',
              'Kustomize base + environment overlays',
              'Packer AMI builds',
              'Manual `kubectl edit` in prod',
            ],
            correctIndex: 1,
            explanation:
              'Kustomize is built into `kubectl` and keeps plain YAML readable for small-to-medium app teams; reserve Service Meshes for strict mTLS/L7 routing scale.',
          },
        ],
      },
    ],
  },
  {
    id: 'stage-7',
    order: 7,
    difficulty: 'Advanced',
    title: 'Observability, SRE & DevSecOps',
    badgeTitle: 'SRE Guardian',
    summary:
      'Close the loop with Metrics, Logs, Traces, SLO error budgets, container security scanning, and blameless postmortems.',
    sweStartingPoint: 'You add `console.log` and check server logs only after customers complain.',
    devopsDestination: 'You detect SLO burn early, trace slow requests end-to-end, secure the supply chain, and lead calm incident triage.',
    accentColor: 'rose',
    steps: [
      {
        id: 's7-three-pillars',
        stageId: 'stage-7',
        stepNumber: 1,
        title: 'Metrics, Logs & Distributed Traces',
        subtitle: 'Use Prometheus, Grafana, Loki, and OpenTelemetry together',
        estimatedMinutes: 20,
        xpReward: 150,
        sweBridge:
          'Metrics tell you *what* is broken, Traces tell you *where* across microservices, and Logs tell you *why*.',
        keyConcepts: [
          'The 4 Golden Signals: Latency, Traffic, Errors, Saturation',
          'Avoiding metric cardinality explosions (never put `user_id` in Prometheus labels!)',
          'Correlating `trace_id` inside structured JSON logs',
        ],
        whenToApply:
          'Every production service — instrument OpenTelemetry and `/metrics` before launch day.',
        toolIds: ['prometheus', 'grafana', 'loki-elk', 'opentelemetry'],
        commandExample: 'curl -s localhost:8080/metrics | grep http_request_duration_seconds',
        questions: [
          {
            id: 'q-s7-1a',
            prompt:
              'A developer adds `user_id` as a Prometheus metric label on `http_requests_total`. Within hours Prometheus runs out of memory and crashes. Why?',
            options: [
              'Prometheus cannot store integers',
              'High-cardinality labels create millions of unique time series; put `user_id` in logs/traces, keep metric labels bounded (route, status)',
              'Grafana blocked the query',
              'TLS encrypted the metrics',
            ],
            correctIndex: 1,
            explanation:
              'Every unique label combination creates a new time series in memory. Always keep Prometheus labels low-cardinality.',
          },
          {
            id: 'q-s7-1b',
            prompt:
              'Checkout latency jumped from 120ms to 3.2s, spanning 5 microservices. Which pillar pinpoints which exact downstream RPC or SQL query took 3.0s?',
            options: [
              'Distributed Tracing (OpenTelemetry -> Tempo/Jaeger)',
              'Host disk usage (`df -h`)',
              'Terraform `plan`',
              'Helm `list`',
            ],
            correctIndex: 0,
            explanation:
              'Distributed tracing follows a single `trace_id` across service hops and reveals the exact slow span.',
          },
        ],
      },
      {
        id: 's7-devsecops',
        stageId: 'stage-7',
        stepNumber: 2,
        title: 'DevSecOps & Software Supply Chain',
        subtitle: 'Shift security left with Trivy, SBOMs, and dynamic Vault secrets',
        estimatedMinutes: 20,
        xpReward: 150,
        sweBridge:
          'Like TypeScript catching bugs at compile time, DevSecOps catches CVEs, IaC misconfigs, and leaked secrets in CI before deploy.',
        keyConcepts: [
          'SAST (code), SCA (dependencies), Container/IaC scanning (Trivy/Checkov)',
          'Dynamic short-lived secrets (Vault / External Secrets Operator)',
          'Supply chain: pinned action SHAs, SBOMs, and image signing (Cosign)',
        ],
        whenToApply:
          'Integrated into CI pipelines and runtime secret delivery for all production workloads.',
        toolIds: ['trivy-snyk', 'vault-secrets'],
        commandExample: 'trivy config ./terraform && trivy image --severity CRITICAL ghcr.io/org/api:sha-abc',
        questions: [
          {
            id: 'q-s7-2a',
            prompt:
              'How do you stop a newly introduced public S3 bucket or overly permissive Security Group in Terraform *before* it reaches AWS?',
            options: [
              'Wait for an annual penetration test',
              'Run IaC policy scanning (Trivy / Checkov / OPA) on every pull request in CI',
              'Only check AWS Console on Fridays',
              'Disable `terraform plan`',
            ],
            correctIndex: 1,
            explanation:
              'Automated IaC scanning in CI catches dangerous misconfigurations while the code is still in PR review.',
          },
          {
            id: 'q-s7-2b',
            prompt:
              'Why is HashiCorp Vault’s dynamic database credential engine safer than static Kubernetes `Secret` objects?',
            options: [
              'Static Kubernetes Secrets are unencrypted base64 in YAML/etcd by default and never auto-expire; Vault issues short-lived, auto-revoked leases',
              'Vault speeds up SQL joins',
              'Kubernetes Secrets only work for Docker Compose',
              'Vault compiles Terraform modules',
            ],
            correctIndex: 0,
            explanation:
              'Short-lived dynamic leases limit credential exposure windows and provide per-workload audit trails.',
          },
        ],
      },
      {
        id: 's7-sre-postmortems',
        stageId: 'stage-7',
        stepNumber: 3,
        title: 'SLOs, Error Budgets & Blameless Postmortems',
        subtitle: 'Balance feature velocity with reliability and turn outages into systemic fixes',
        estimatedMinutes: 15,
        xpReward: 160,
        sweBridge:
          'Error budgets give product & engineering an objective math contract: 99.9% SLO = ~43 minutes of allowed downtime/month.',
        keyConcepts: [
          'SLI (measured metric) -> SLO (target %) -> Error Budget (100% - SLO)',
          'Incident roles: Incident Commander, Comms Lead, Ops Lead — calm triage, mitigate first, root-cause second',
          'Blameless postmortems: fix systems & guardrails, never blame individuals',
        ],
        whenToApply:
          'When deciding whether to ship risky features vs pay down reliability debt, and after every production incident.',
        toolIds: ['prometheus', 'grafana', 'k6-chaos'],
        commandExample: '# SLO: 99.9% requests < 300ms | Monthly Error Budget: 43.2m',
        questions: [
          {
            id: 'q-s7-3a',
            prompt:
              'During a SEV-1 outage right after a deploy, you have a clear rollback option and a hunch about a subtle code fix. What does SRE best practice dictate?',
            options: [
              'Debug and write a live hotfix in production for 45 minutes while customers wait',
              'Mitigate impact immediately (rollback / toggle feature flag / shift traffic), then investigate root cause calmly',
              'Find out who merged the PR first',
              'Restart Prometheus to clear alerts',
            ],
            correctIndex: 1,
            explanation:
              'In incident response, Mean Time to Recovery (MTTR) comes first: restore service via rollback/flag, then debug safely.',
          },
          {
            id: 'q-s7-3b',
            prompt:
              'Your service burned 100% of its monthly Error Budget in week 2 after three broken deploys. How should an SRE-minded team respond?',
            options: [
              'Delete the SLO dashboard',
              'Freeze non-critical feature launches temporarily and invest sprints in automated canary gates, tests, and observability',
              'Blame the junior developer in the postmortem',
              'Turn off alerting so on-call sleeps better',
            ],
            correctIndex: 1,
            explanation:
              'Error budgets align product and engineering: when the budget is exhausted, reliability work automatically takes priority.',
          },
        ],
      },
    ],
  },
];

export const ALL_ROADMAP_STEPS = ROADMAP_STAGES.flatMap((stage) => stage.steps);
