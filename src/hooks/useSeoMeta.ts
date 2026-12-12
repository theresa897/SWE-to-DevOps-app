import { useEffect } from 'react';
import type { AppView } from '../types/game';

interface ViewMeta {
  title: string;
  description: string;
}

const VIEW_META: Record<AppView, ViewMeta> = {
  roadmap: {
    title: 'OpsQuest — DevOps Transition Roadmap for Software Engineers',
    description:
      'Step-by-step interactive DevOps roadmap for software engineers: Linux, GitOps, Docker, CI/CD, Terraform IaC, Kubernetes, Observability, and DevSecOps.',
  },
  tools: {
    title: 'DevOps Tool Codex & Decision Matrix — When to Use Each Tool | OpsQuest',
    description:
      'Compare 28+ essential DevOps tools (Docker vs Kubernetes, Terraform vs Ansible, GitHub Actions vs ArgoCD, Prometheus vs Loki) and learn exactly when to use each.',
  },
  arena: {
    title: 'Ops Arena — CI/CD Pipeline Builder & Production Incident Simulator | OpsQuest',
    description:
      'Practice ordering CI/CD pipelines, choosing the right DevOps tool for real-world constraints, and triaging 3 AM production incidents.',
  },
  profile: {
    title: 'Transition Readiness & DevOps Skill Badges | OpsQuest',
    description:
      'Track your SWE-to-DevOps readiness score across all 7 engineering pillars, unlock badges, and safely export or import your progress.',
  },
};

export function useSeoMeta(activeView: AppView): void {
  useEffect(() => {
    const meta = VIEW_META[activeView];
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute('content', meta.description);
    }

    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    if (ogTitleEl) {
      ogTitleEl.setAttribute('content', meta.title);
    }

    const ogDescEl = document.querySelector('meta[property="og:description"]');
    if (ogDescEl) {
      ogDescEl.setAttribute('content', meta.description);
    }

    const url = new URL(window.location.href);
    if (activeView === 'roadmap') {
      url.searchParams.delete('view');
    } else {
      url.searchParams.set('view', activeView);
    }
    window.history.replaceState(null, '', url.toString());
  }, [activeView]);
}

export function getInitialViewFromUrl(): AppView {
  if (typeof window === 'undefined') {
    return 'roadmap';
  }
  const param = new URLSearchParams(window.location.search).get('view');
  if (param === 'tools' || param === 'arena' || param === 'profile' || param === 'roadmap') {
    return param;
  }
  return 'roadmap';
}
