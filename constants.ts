
import { Role } from './types';

export const INITIAL_ABAO_HP = 10000;
export const PLAYER_SPEED = 15;
export const ATTACK_RANGE = 120;
export const ABAO_SKILL_COOLDOWN_MS = 8000;
export const ABAO_KNOCKBACK_COOLDOWN_MS = 20000;

export type AbaoPhaseConfig = {
  id: number;
  label: string;
  threshold: number;
  moveInterval: number;
  skillChance: number;
  knockbackChance: number;
};

export const ABAO_PHASES: AbaoPhaseConfig[] = [
  {
    id: 1,
    label: '監視',
    threshold: 0.7,
    moveInterval: 1700,
    skillChance: 0.68,
    knockbackChance: 0.5
  },
  {
    id: 2,
    label: '暴走',
    threshold: 0.4,
    moveInterval: 1300,
    skillChance: 0.82,
    knockbackChance: 0.6
  },
  {
    id: 3,
    label: '崩壞',
    threshold: 0,
    moveInterval: 900,
    skillChance: 0.9,
    knockbackChance: 0.7
  }
];

export const getAbaoPhase = (hp: number, maxHp: number) => {
  const ratio = maxHp > 0 ? hp / maxHp : 0;
  return ABAO_PHASES.find((phase) => ratio >= phase.threshold) ?? ABAO_PHASES[ABAO_PHASES.length - 1];
};

export const ROLE_CONFIG = {
  [Role.BEAUTY]: {
    icon: 'fa-solid fa-heart',
    attack: 12,
    special: '色誘',
    ultName: '超強力電眼',
    accent: 'text-rose-400',
    chip: 'bg-rose-500/15 border-rose-500/40'
  },
  [Role.JIAOWU]: {
    icon: 'fa-solid fa-book',
    attack: 10,
    special: '排課表',
    ultName: '課表炸彈',
    accent: 'text-emerald-300',
    chip: 'bg-emerald-500/15 border-emerald-500/40'
  },
  [Role.XUEWU]: {
    icon: 'fa-solid fa-bullhorn',
    attack: 11,
    special: '記警告',
    ultName: '大過喇叭',
    accent: 'text-orange-300',
    chip: 'bg-orange-500/15 border-orange-500/40'
  },
  [Role.HR]: {
    icon: 'fa-solid fa-users',
    attack: 9,
    special: '遞辭呈',
    ultName: '集體罷工',
    accent: 'text-sky-300',
    chip: 'bg-sky-500/15 border-sky-500/40'
  },
  [Role.CHUNA]: {
    icon: 'fa-solid fa-coins',
    attack: 13,
    special: '算錯帳',
    ultName: '資金凍結',
    accent: 'text-amber-300',
    chip: 'bg-amber-500/15 border-amber-500/40'
  },
  [Role.MEIGONG]: {
    icon: 'fa-solid fa-palette',
    attack: 9,
    special: '改圖層',
    ultName: '全層覆蓋',
    accent: 'text-fuchsia-300',
    chip: 'bg-fuchsia-500/15 border-fuchsia-500/40'
  },
};

export const OFFICE_WIDTH = 800;
export const OFFICE_HEIGHT = 600;
