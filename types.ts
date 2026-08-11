
export enum Role {
  BEAUTY = '美女',
  JIAOWU = '教務',
  XUEWU = '學務',
  HR = '人資',
  CHUNA = '出納',
  MEIGONG = '美工'
}

export interface Player {
  id: string;
  name: string;
  role: Role;
  x: number;
  y: number;
  score: number;
  energy: number; // For ultimate skill charging
  lastUpdate: number; // 用於判斷玩家是否還在線
  lastAction?: string;
}

export interface AbaoState {
  hp: number;
  maxHp: number;
  isAngry: boolean;
  position: { x: number; y: number };
  lastTaunt: string;
  activeSkill?: string; // e.g., 'KNOCKBACK', 'DODGE'
  lastSkillAt?: number;
  lastSkillType?: string;
  lastKnockbackAt?: number;
}

export interface GameState {
  players: Player[];
  abao: AbaoState;
  officeId: string;
  isGameOver: boolean;
}
