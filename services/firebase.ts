
import { initializeApp } from 'firebase/app';
import {
  getDatabase,
  ref,
  set,
  onValue,
  push,
  onDisconnect,
  remove,
  update,
  get,
  runTransaction
} from 'firebase/database';
import { GameState, Player, Role } from '../types';
import {
  ABAO_KNOCKBACK_COOLDOWN_MS,
  ABAO_SKILL_COOLDOWN_MS,
  getAbaoPhase,
  INITIAL_ABAO_HP,
  OFFICE_HEIGHT,
  OFFICE_WIDTH
} from '../constants';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Use a fixed office ID for now, or generate one from URL params later
const OFFICE_ID = 'default-office';
const ROLE_VALUES = new Set(Object.values(Role));

const normalizeRole = (role: unknown): Role | null => {
  if (typeof role !== 'string') return null;
  if (ROLE_VALUES.has(role as Role)) return role as Role;
  if (role in Role) {
    return Role[role as keyof typeof Role];
  }
  return null;
};

export const joinGame = async (name: string, role: Role): Promise<Player> => {
  const playersRef = ref(db, `offices/${OFFICE_ID}/players`);
  const newPlayerRef = push(playersRef);

  const newPlayer: Player = {
    id: newPlayerRef.key!,
    name,
    role,
    x: Math.random() * (OFFICE_WIDTH - 100) + 50,
    y: Math.random() * (OFFICE_HEIGHT - 100) + 50,
    score: 0,
    energy: 0,
    lastUpdate: Date.now()
  };

  await set(newPlayerRef, newPlayer);

  // Remove player on disconnect
  onDisconnect(newPlayerRef).remove();

  return newPlayer;
};

export const updatePlayerPosition = (player: Player) => {
  const playerRef = ref(db, `offices/${OFFICE_ID}/players/${player.id}`);
  update(playerRef, {
    x: player.x,
    y: player.y,
    lastUpdate: Date.now(),
    lastAction: null // Clear any stale action (like ATTACK) on move
  });
};

export const updatePlayerScore = (playerId: string, score: number, energy: number, lastAction: string) => {
  const playerRef = ref(db, `offices/${OFFICE_ID}/players/${playerId}`);
  update(playerRef, {
    score,
    energy,
    lastAction,
    lastUpdate: Date.now()
  });

  // Automatically clear action after 2 seconds so UI effects don't stick
  setTimeout(() => {
    update(playerRef, { lastAction: null });
  }, 2000);
};

export const ensurePlayer = async (player: Player) => {
  const playerRef = ref(db, `offices/${OFFICE_ID}/players/${player.id}`);
  const safeX = Math.min(Math.max(0, player.x), OFFICE_WIDTH - 60);
  const safeY = Math.min(Math.max(0, player.y), OFFICE_HEIGHT - 60);
  await update(playerRef, {
    ...player,
    x: safeX,
    y: safeY,
    lastUpdate: Date.now()
  });
  onDisconnect(playerRef).remove();
};

export const attackAbaoWithTransaction = async (damage: number, playerId: string) => {
  const abaoRef = ref(db, `offices/${OFFICE_ID}/abao`);

  let triggeredSkill: string | null = null;

  await runTransaction(abaoRef, (abao) => {
    if (abao) {
      abao.hp = Math.max(0, abao.hp - damage);
      abao.isAngry = true;

      // Lower chance to trigger a reaction when hit
      const now = Date.now();
      const lastSkillAt = typeof abao.lastSkillAt === 'number' ? abao.lastSkillAt : 0;
      const lastKnockbackAt = typeof abao.lastKnockbackAt === 'number' ? abao.lastKnockbackAt : 0;
      const lastSkillType = typeof abao.lastSkillType === 'string' ? abao.lastSkillType : null;
      const canTriggerSkill = now - lastSkillAt >= ABAO_SKILL_COOLDOWN_MS;
      const canTriggerKnockback = now - lastKnockbackAt >= ABAO_KNOCKBACK_COOLDOWN_MS;

      const skillRoll = Math.random();
      const phase = getAbaoPhase(abao.hp, abao.maxHp);
      if (skillRoll < phase.skillChance && !abao.activeSkill && canTriggerSkill) {
        let nextSkill = skillRoll < phase.knockbackChance ? 'KNOCKBACK' : 'DODGE';
        if (nextSkill === 'KNOCKBACK' && (!canTriggerKnockback || lastSkillType === 'KNOCKBACK')) {
          nextSkill = 'DODGE';
        }
        triggeredSkill = nextSkill;
        abao.activeSkill = nextSkill;
        abao.lastSkillAt = now;
        abao.lastSkillType = nextSkill;
        if (nextSkill === 'KNOCKBACK') {
          abao.lastKnockbackAt = now;
        }

        if (nextSkill === 'DODGE') {
          // Move to a completely random spot to simulate flinching/evading
          abao.position = {
            x: Math.min(Math.max(100, Math.random() * (OFFICE_WIDTH - 100)), OFFICE_WIDTH - 100),
            y: Math.min(Math.max(100, Math.random() * (OFFICE_HEIGHT - 100)), OFFICE_HEIGHT - 100)
          };
        }
      }
    }
    return abao;
  });

  // If a skill was triggered, schedule clearing it later to allow animations to play
  if (triggeredSkill) {
    setTimeout(() => {
      update(abaoRef, { activeSkill: null });
    }, 800);
  }
};

export const updateAbaoPosition = (x: number, y: number) => {
  const posRef = ref(db, `offices/${OFFICE_ID}/abao/position`);
  set(posRef, { x, y });
};

export const triggerAbaoSkill = async (skill: string) => {
  const abaoRef = ref(db, `offices/${OFFICE_ID}/abao`);
  const now = Date.now();
  await runTransaction(abaoRef, (abao) => {
    if (!abao) return abao;
    if (abao.activeSkill) return abao;
    const lastSkillAt = typeof abao.lastSkillAt === 'number' ? abao.lastSkillAt : 0;
    const lastKnockbackAt = typeof abao.lastKnockbackAt === 'number' ? abao.lastKnockbackAt : 0;
    const canTriggerSkill = now - lastSkillAt >= ABAO_SKILL_COOLDOWN_MS;
    const canTriggerKnockback = now - lastKnockbackAt >= ABAO_KNOCKBACK_COOLDOWN_MS;
    if (!canTriggerSkill) return abao;
    if (skill === 'KNOCKBACK' && !canTriggerKnockback) return abao;
    abao.activeSkill = skill;
    abao.lastSkillAt = now;
    abao.lastSkillType = skill;
    if (skill === 'KNOCKBACK') {
      abao.lastKnockbackAt = now;
    }
    return abao;
  });

  // Clear skill after a short duration
  setTimeout(() => {
    update(abaoRef, { activeSkill: null });
  }, 1000);
};

export const subscribeToGameState = (callback: (state: GameState) => void) => {
  const officeRef = ref(db, `offices/${OFFICE_ID}`);

  return onValue(officeRef, (snapshot) => {
    const data = snapshot.val();

    if (!data || !data.abao) {
      // Initialize if empty or missing boss
      const initialState = {
        abao: {
          hp: INITIAL_ABAO_HP,
          maxHp: INITIAL_ABAO_HP,
          isAngry: false,
          position: { x: OFFICE_WIDTH / 2, y: OFFICE_HEIGHT / 2 },
          lastTaunt: "阿寶：系統要更新，大家重新來過！",
          lastSkillAt: 0,
          lastSkillType: null,
          lastKnockbackAt: 0
        },
        officeId: OFFICE_ID,
        isGameOver: false
      };
      update(officeRef, initialState);
      // If we are initializing, the first snapshot might be partial, 
      // but the next one will have everything.
      return;
    }

    if (data.abao.activeSkill) {
      const lastSkillAt = typeof data.abao.lastSkillAt === 'number' ? data.abao.lastSkillAt : 0;
      if (!lastSkillAt || (Date.now() - lastSkillAt > 1500)) {
        update(ref(db, `offices/${OFFICE_ID}/abao`), { activeSkill: null });
      }
    }

    // Convert players object to array and filter out stale players (older than 24h)
    const now = Date.now();
    const playersMap = data.players || {};
    // Extended timeout to 24 hours to keep idle players visible
    const playersList: Player[] = [];
    const roleFixes: Record<string, Role> = {};

    Object.entries(playersMap).forEach(([playerId, raw]) => {
      if (!raw || typeof raw !== 'object') return;
      const lastUpdate = typeof (raw as any).lastUpdate === 'number' ? (raw as any).lastUpdate : 0;
      if ((now - lastUpdate) >= 24 * 60 * 60 * 1000) return;
      const normalizedRole = normalizeRole((raw as any).role);
      if (!normalizedRole) return;
      if ((raw as any).role !== normalizedRole) {
        roleFixes[`${playerId}/role`] = normalizedRole;
      }
      playersList.push({
        ...(raw as Player),
        id: (raw as any).id ?? playerId,
        role: normalizedRole,
        lastUpdate
      });
    });

    if (Object.keys(roleFixes).length > 0) {
      update(ref(db, `offices/${OFFICE_ID}/players`), roleFixes);
    }

    const gameState: GameState = {
      players: playersList as Player[],
      abao: data.abao,
      officeId: OFFICE_ID, // or data.officeId
      isGameOver: data.abao?.hp <= 0
    };

    callback(gameState);
  });
};

export const setAbaoTaunt = (taunt: string) => {
  const tauntRef = ref(db, `offices/${OFFICE_ID}/abao/lastTaunt`);
  set(tauntRef, taunt);
  // Also calm abao down
  const angryRef = ref(db, `offices/${OFFICE_ID}/abao/isAngry`);
  set(angryRef, false);
};

export const resetGame = async (wipePlayers: boolean = false) => {
  const officeRef = ref(db, `offices/${OFFICE_ID}`);
  const playersSnapshot = await get(ref(db, `offices/${OFFICE_ID}/players`));
  const players = playersSnapshot.val() || {};

  const updates: any = {
    "abao/hp": INITIAL_ABAO_HP,
    "abao/maxHp": INITIAL_ABAO_HP,
    "abao/isAngry": false,
    "abao/lastTaunt": "阿寶：系統已重置，該回家了吧？",
    "abao/lastSkillAt": 0,
    "abao/lastSkillType": null,
    "abao/lastKnockbackAt": 0,
    "isGameOver": false
  };

  if (wipePlayers) {
    updates["players"] = null; // WIPE ALL PLAYERS to clear ghosts
  } else {
    // Soft Reset: Keep players, reset scores/energy
    Object.keys(players).forEach(playerId => {
      updates[`players/${playerId}/score`] = 0;
      updates[`players/${playerId}/energy`] = 0;
      updates[`players/${playerId}/lastAction`] = null;
    });
  }

  await update(officeRef, updates);
};
