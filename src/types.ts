export type Quality = 'curated' | 'analysis';

export interface Ability {
  id: string;
  name: string;
  kind: 'ability';
  icon: string;
  description: string;
  modeText: string;
  values: Record<string, string>;
  notes: string[];
  changed: boolean;
  tags: string[];
}

export interface Augment {
  id: string;
  kind: 'augment';
  name: string;
  abilityId: string;
  stat: string;
  values: string[];
  icon: string;
}

export interface Item {
  id: string;
  name: string;
  kind: 'item' | 'relic';
  icon: string;
  description: string;
  cost: number | null;
  stats: string[];
  recipe: string;
  analysisText?: string;
  officialCost?: number;
}

export interface SouvenirAugment {
  stat: string;
  values: string[];
}

export interface Souvenir {
  id: string;
  name: string;
  kind: 'souvenir';
  icon: string;
  description: string;
  cost: number | null;
  augments: SouvenirAugment[];
  heroSpecific: boolean;
}

export interface SkillStep {
  abilityId: string;
  description: string;
}

export interface AugmentPriority {
  augmentId: string;
  reason: string;
}

export interface ItemPriority {
  itemId: string;
  tier: string;
  reason: string;
  purchaseNote: string;
  stage?: 'start' | 'mid' | 'late';
}

export interface RelicPriority {
  itemId: string;
  reason: string;
}

export interface CogUpgrade {
  points: string;
  gears: string;
  recommendation: string;
}

export interface Build {
  id: string;
  name: string;
  summary: string;
  skillOrder: SkillStep[];
  augmentPriority: AugmentPriority[];
  itemPriority: ItemPriority[];
  situationalItems: string[];
  relicPriority: RelicPriority[];
  recommendedSouvenirs: string[];
  cogUpgrades: CogUpgrade[];
  notes: string;
  gameplay?: string[];
}

export interface BuildOverride extends Partial<Build> {
  focusAbilityIds?: string[];
  quality?: Quality;
}

export interface Talent {
  level: number;
  left: string;
  right: string;
}

export interface Hero {
  id: string;
  name: string;
  primaryAttribute: string;
  unlockedByDefault: boolean;
  available: boolean;
  unlockCost: number;
  icon: string;
  roles: string[];
  summary: string;
  stats: Record<string, string>;
  abilities: Ability[];
  talents: Talent[];
  augments: Augment[];
  itemPool: string[];
  relicPool: string[];
  mainSouvenirIds: string[];
  flexSouvenirIds: string[];
  souvenirPool: string[];
  baseBuild: Build;
  buildOverrides: Record<string, BuildOverride>;
  sourceUrl: string;
}

export interface UpgradeNode {
  position: number;
  name: string;
  description: string;
  cost: number;
}

export interface UpgradeBranch {
  id: string;
  name: string;
  description: string;
  nodes: UpgradeNode[];
}

export interface Source {
  title: string;
  url: string;
}

export interface HeroSynergy {
  id: string;
  name: string;
  heroIds: string[];
  souvenirIds: string[];
  essence: string;
  strength: string;
  implementation: string[];
}

export type ExploitStatus = 'confirmed' | 'outdated' | 'unconfirmed';

export interface Exploit {
  id: string;
  name: string;
  status: ExploitStatus;
  heroIds: string[];
  souvenirIds: string[];
  summary: string;
  implementation: string[];
  evidence: string;
  sourceTitle: string;
  sourceUrl: string;
  checkedAt: string;
}

export interface GameData {
  schemaVersion: number;
  mode: {
    name: string;
    event: string;
    act: number;
    gameBuild: string;
    sourceUpdatedAt: string;
    teamSize: number;
    rounds: number;
    description: string;
    disclaimer: string;
  };
  sources: Source[];
  heroes: Hero[];
  items: Item[];
  souvenirs: Souvenir[];
  upgradeBranches: UpgradeBranch[];
  synergies: HeroSynergy[];
  exploits: Exploit[];
}

export interface ResolvedBuild extends Build {
  startingSouvenir: Souvenir;
  focusAbilityIds: string[];
  quality: Quality;
}
