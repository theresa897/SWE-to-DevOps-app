export interface RankTier {
  level: number;
  title: string;
  minXp: number;
  maxXp: number;
  summary: string;
}

export const RANK_TIERS: readonly RankTier[] = [
  {
    level: 1,
    title: 'App Developer',
    minXp: 0,
    maxXp: 249,
    summary: 'Comfortable with local code & Git; stepping onto the production bridge.',
  },
  {
    level: 2,
    title: 'Shell & Net Scout',
    minXp: 250,
    maxXp: 599,
    summary: 'Reads Linux processes, ports, DNS, and TLS certificates with confidence.',
  },
  {
    level: 3,
    title: 'Container Smith',
    minXp: 600,
    maxXp: 1099,
    summary: 'Builds lean multi-stage Docker images and multi-service Compose stacks.',
  },
  {
    level: 4,
    title: 'Pipeline Architect',
    minXp: 1100,
    maxXp: 1699,
    summary: 'Automates CI/CD gates, artifact promotion, and zero-downtime rollouts.',
  },
  {
    level: 5,
    title: 'IaC Provisioner',
    minXp: 1700,
    maxXp: 2399,
    summary: 'Models cloud networks, IAM, and compute declaratively with Terraform.',
  },
  {
    level: 6,
    title: 'K8s Commander',
    minXp: 2400,
    maxXp: 3199,
    summary: 'Orchestrates resilient workloads, Helm charts, and autoscaling clusters.',
  },
  {
    level: 7,
    title: 'SRE Guardian',
    minXp: 3200,
    maxXp: 999999,
    summary: 'Masters observability, DevSecOps supply-chain safety, and calm 3 AM triage.',
  },
];

export function getRankForXp(xp: number): {
  current: RankTier;
  next: RankTier | null;
  progressPercent: number;
} {
  const safeXp = Math.max(0, Math.floor(xp));
  let current = RANK_TIERS[0];
  let next: RankTier | null = RANK_TIERS[1] ?? null;

  for (let i = 0; i < RANK_TIERS.length; i += 1) {
    if (safeXp >= RANK_TIERS[i].minXp) {
      current = RANK_TIERS[i];
      next = RANK_TIERS[i + 1] ?? null;
    }
  }

  if (!next) {
    return { current, next: null, progressPercent: 100 };
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const earnedInTier = Math.max(0, safeXp - current.minXp);
  const progressPercent = Math.min(100, Math.round((earnedInTier / span) * 100));

  return { current, next, progressPercent };
}
