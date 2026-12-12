export type AppView = 'roadmap' | 'tools' | 'arena' | 'profile';

export type ToolCategory =
  | 'linux-net'
  | 'containers'
  | 'cicd'
  | 'iac-cloud'
  | 'orchestration'
  | 'observability'
  | 'security';

export interface QuizQuestion {
  id: string;
  prompt: string;
  contextCode?: string;
  options: readonly string[];
  correctIndex: number;
  explanation: string;
  toolTip?: string;
}

export interface RoadmapStep {
  id: string;
  stageId: string;
  stepNumber: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  xpReward: number;
  sweBridge: string;
  keyConcepts: readonly string[];
  whenToApply: string;
  toolIds: readonly string[];
  commandExample: string;
  questions: readonly QuizQuestion[];
}

export interface RoadmapStage {
  id: string;
  order: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  title: string;
  badgeTitle: string;
  summary: string;
  sweStartingPoint: string;
  devopsDestination: string;
  accentColor: 'sky' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'violet' | 'cyan';
  steps: readonly RoadmapStep[];
}

export interface DevOpsTool {
  id: string;
  name: string;
  category: ToolCategory;
  tagline: string;
  sweBridge: string;
  whenToUse: readonly string[];
  whenNotToUse: readonly string[];
  alternatives: readonly string[];
  snippet: string;
  complexity: 'Starter' | 'Core' | 'Advanced';
  stageOrder: number;
}

export interface PipelineStepItem {
  id: string;
  label: string;
  tool: string;
  hint: string;
}

export interface PipelineChallenge {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  correctOrder: readonly PipelineStepItem[];
  whyThisOrder: string;
}

export interface IncidentOption {
  label: string;
  toolUsed: string;
  isOptimal: boolean;
  outcome: string;
  nextStepIndex?: number;
}

export interface IncidentStep {
  situation: string;
  terminalLog: string;
  options: readonly IncidentOption[];
}

export interface IncidentScenario {
  id: string;
  title: string;
  severity: 'SEV-1' | 'SEV-2';
  service: string;
  xpReward: number;
  steps: readonly IncidentStep[];
  postmortemTakeaway: string;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  iconKey: 'terminal' | 'container' | 'workflow' | 'cloud' | 'compass' | 'shield' | 'flame' | 'award' | 'server' | 'git';
  conditionLabel: string;
  stageOrder?: number;
}

export type ThemeMode = 'light' | 'dark';

export interface PlayerProgress {
  version: number;
  theme: ThemeMode;
  callsign: string;
  hasSetName: boolean;
  xp: number;
  streak: number;
  bestStreak: number;
  explorerMode: boolean;
  completedStepIds: string[];
  reviewedToolIds: string[];
  completedArenaIds: string[];
  unlockedBadgeIds: string[];
  correctAnswersCount: number;
  totalAnswersCount: number;
  lastActiveIso: string;
}
