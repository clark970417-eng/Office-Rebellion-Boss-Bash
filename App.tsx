
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Role, Player, AbaoState, GameState } from './types';
import {
  INITIAL_ABAO_HP,
  ROLE_CONFIG,
  OFFICE_WIDTH,
  OFFICE_HEIGHT,
  ATTACK_RANGE,
  ABAO_SKILL_COOLDOWN_MS,
  ABAO_KNOCKBACK_COOLDOWN_MS,
  getAbaoPhase
} from './constants';
import { getBossTaunt as getAbaoTaunt } from './services/geminiService';
import OfficeCanvas from './components/OfficeCanvas';
import CharacterSelector from './components/CharacterSelector';
import MobileControls from './components/MobileControls';
import { RoleIcon } from './components/roleIcons';
import { playSfx, unlockAudio } from './services/sfx';

const App: React.FC = () => {
  const [me, setMe] = useState<Player | null>(null);
  const [showInstructions, setShowInstructions] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);
  const meRef = useRef<Player | null>(null);
  const gameOverSoundedRef = useRef(false);
  const moveSyncRef = useRef<{
    lastSentAt: number;
    lastSentX: number;
    lastSentY: number;
    timeoutId: number | null;
    pending: { x: number; y: number } | null;
  }>({
    lastSentAt: 0,
    lastSentX: 0,
    lastSentY: 0,
    timeoutId: null,
    pending: null
  });
  const ensurePlayerRef = useRef<{ inFlight: boolean; lastAttemptAt: number }>({
    inFlight: false,
    lastAttemptAt: 0
  });
  const [gameState, setGameState] = useState<GameState>({
    players: [],
    abao: {
      hp: INITIAL_ABAO_HP,
      maxHp: INITIAL_ABAO_HP,
      isAngry: false,
      position: { x: OFFICE_WIDTH / 2, y: OFFICE_HEIGHT / 2 },
      lastTaunt: "大家都去哪了？！還不快回來工作！",
    },
    officeId: '大辦公室',
    isGameOver: false,
  });

  /* Firebase Integration */
  useEffect(() => {
    meRef.current = me;
  }, [me]);

  useEffect(() => {
    if (!me) return;
    const sync = moveSyncRef.current;
    if (sync.timeoutId) {
      window.clearTimeout(sync.timeoutId);
    }
    moveSyncRef.current = {
      lastSentAt: 0,
      lastSentX: me.x,
      lastSentY: me.y,
      timeoutId: null,
      pending: null
    };
  }, [me?.id]);

  useEffect(() => {
    return () => {
      const sync = moveSyncRef.current;
      if (sync.timeoutId) {
        window.clearTimeout(sync.timeoutId);
      }
    };
  }, []);

  useEffect(() => {
    if (gameState.isGameOver && !gameOverSoundedRef.current) {
      playSfx('gameOver');
    }
    gameOverSoundedRef.current = gameState.isGameOver;
  }, [gameState.isGameOver]);

  useEffect(() => {
    let unsub: (() => void) | null = null;

    // Subscribe to Firebase Game State
    import('./services/firebase').then(({ subscribeToGameState }) => {
      unsub = subscribeToGameState((newState) => {
        setGameState(newState);

        // Session Persistence Check
        // If we are not logged in (me is null), check if we have a saved session
        setMe((currentMe) => {
          if (currentMe) return currentMe; // Already logged in, no need to change

          const savedPid = typeof localStorage !== 'undefined' ? localStorage.getItem('office_rebellion_pid') : null;
          if (savedPid) {
            const foundPlayer = newState.players.find(p => p.id === savedPid);
            if (foundPlayer) {
              console.log("Restoring session for:", foundPlayer.name);
              return foundPlayer;
            }
          }
          return null;
        });
      });
    });

    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);

    // Secret Key Listener for Cleanup (Shift + Alt + C)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.shiftKey && e.altKey && (e.key === 'C' || e.key === 'c')) {
        console.log("Secret Cleanup Triggered!");
        import('./services/firebase').then(({ resetGame }) => {
          resetGame(true).then(() => {
            alert("🧹 掃地阿姨來了！所有鬼魂與狀態已清除。");
            // Clear local session on explicit hard reset
            localStorage.removeItem('office_rebellion_pid');
            window.location.reload();
          });
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      if (unsub) unsub();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []); // Run only once on mount

  const ensureMeOnServer = useCallback(() => {
    if (!me) return;
    const now = Date.now();
    const guard = ensurePlayerRef.current;
    if (guard.inFlight || now - guard.lastAttemptAt < 1500) return;
    guard.inFlight = true;
    guard.lastAttemptAt = now;
    import('./services/firebase')
      .then(({ ensurePlayer }) => ensurePlayer(me))
      .finally(() => {
        guard.inFlight = false;
      });
  }, [me]);

  const syncMeFromServer = useCallback(() => {
    if (!me) return;
    const serverPlayer = gameState.players.find(player => player.id === me.id);
    if (serverPlayer) {
      setMe((current) => {
        if (!current || current.id !== serverPlayer.id) return current;
        if (
          current.x === serverPlayer.x &&
          current.y === serverPlayer.y &&
          current.score === serverPlayer.score &&
          current.energy === serverPlayer.energy &&
          current.lastUpdate === serverPlayer.lastUpdate
        ) {
          return current;
        }
        return { ...current, ...serverPlayer };
      });
      return;
    }
    ensureMeOnServer();
  }, [gameState.players, me, ensureMeOnServer]);

  useEffect(() => {
    if (!me) return;
    if (gameState.players.some(player => player.id === me.id)) return;
    ensureMeOnServer();
  }, [gameState.players, me, ensureMeOnServer]);

  useEffect(() => {
    if (!me) return;
    if (document.visibilityState !== 'visible') return;
    const serverPlayer = gameState.players.find(player => player.id === me.id);
    if (!serverPlayer) return;
    const dist = Math.hypot(serverPlayer.x - me.x, serverPlayer.y - me.y);
    if (dist > 120) {
      setMe((current) => {
        if (!current || current.id !== serverPlayer.id) return current;
        return { ...current, ...serverPlayer };
      });
    }
  }, [gameState.players, me]);

  useEffect(() => {
    if (!me) return;
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncMeFromServer();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleVisibility);
    };
  }, [me, syncMeFromServer]);

  // Abao's Random Movement Logic (Host-only)
  useEffect(() => {
    if (!me || gameState.isGameOver) return;

    // Determine if I am the "Leader" (the one responsible for moving Abao)
    // We sort players by ID and pick the first one.
    // We sort players by ID and pick the first one.
    const sortedPlayers = [...gameState.players]
      .filter(p => p && p.id) // Filter out invalid players
      .sort((a, b) => a.id.localeCompare(b.id));
    const isLeader = sortedPlayers.length > 0 && sortedPlayers[0].id === me.id;

    if (!isLeader) return;

    const phase = getAbaoPhase(gameState.abao.hp, gameState.abao.maxHp);
    const interval = setInterval(() => {
      const { abao } = gameState;

      // Randomly decide to use a skill
      const rand = Math.random();
      const now = Date.now();
      const lastSkillAt = gameState.abao.lastSkillAt ?? 0;
      const lastKnockbackAt = gameState.abao.lastKnockbackAt ?? 0;
      const lastSkillType = gameState.abao.lastSkillType ?? null;
      const canTriggerSkill = now - lastSkillAt >= ABAO_SKILL_COOLDOWN_MS;
      if (rand < phase.skillChance && canTriggerSkill) {
        let skill = rand < phase.knockbackChance ? 'KNOCKBACK' : 'DODGE';
        if (skill === 'KNOCKBACK' && ((now - lastKnockbackAt) < ABAO_KNOCKBACK_COOLDOWN_MS || lastSkillType === 'KNOCKBACK')) {
          skill = 'DODGE';
        }
        import('./services/firebase').then(({ triggerAbaoSkill, updateAbaoPosition }) => {
          triggerAbaoSkill(skill);
          if (skill === 'DODGE') {
            // DODGE: Abao suddenly moves somewhere else
            const nextX = Math.min(Math.max(100, Math.random() * OFFICE_WIDTH - 100), OFFICE_WIDTH - 100);
            const nextY = Math.min(Math.max(100, Math.random() * OFFICE_HEIGHT - 100), OFFICE_HEIGHT - 100);
            updateAbaoPosition(nextX, nextY);
          }
        });
        return; // Skip normal movement if using skill
      }

      // Normal random movement
      const moveX = (Math.random() - 0.5) * 60;
      const moveY = (Math.random() - 0.5) * 60;

      const nextX = Math.min(Math.max(50, abao.position.x + moveX), OFFICE_WIDTH - 50);
      const nextY = Math.min(Math.max(50, abao.position.y + moveY), OFFICE_HEIGHT - 50);

      import('./services/firebase').then(({ updateAbaoPosition }) => {
        updateAbaoPosition(nextX, nextY);
      });
    }, phase.moveInterval);

    return () => clearInterval(interval);
  }, [me, gameState.players, gameState.abao, gameState.isGameOver]);

  const MOVE_SYNC_INTERVAL = 120;
  const MOVE_SYNC_MAX_DISTANCE = 40;

  const sendMoveUpdate = useCallback((x: number, y: number) => {
    const currentMe = meRef.current;
    if (!currentMe) return;
    import('./services/firebase').then(({ updatePlayerPosition }) => {
      updatePlayerPosition({ ...currentMe, x, y, lastUpdate: Date.now(), lastAction: undefined });
    });
  }, []);

  const scheduleMoveSync = useCallback((x: number, y: number) => {
    const now = Date.now();
    const sync = moveSyncRef.current;
    const elapsed = now - sync.lastSentAt;
    const dist = Math.hypot(x - sync.lastSentX, y - sync.lastSentY);

    if (elapsed >= MOVE_SYNC_INTERVAL || dist >= MOVE_SYNC_MAX_DISTANCE) {
      sync.lastSentAt = now;
      sync.lastSentX = x;
      sync.lastSentY = y;
      if (sync.timeoutId) {
        window.clearTimeout(sync.timeoutId);
        sync.timeoutId = null;
        sync.pending = null;
      }
      sendMoveUpdate(x, y);
      return;
    }

    sync.pending = { x, y };
    if (!sync.timeoutId) {
      const wait = Math.max(0, MOVE_SYNC_INTERVAL - elapsed);
      sync.timeoutId = window.setTimeout(() => {
        const pending = sync.pending;
        sync.timeoutId = null;
        sync.pending = null;
        if (!pending) return;
        sync.lastSentAt = Date.now();
        sync.lastSentX = pending.x;
        sync.lastSentY = pending.y;
        sendMoveUpdate(pending.x, pending.y);
      }, wait);
    }
  }, [sendMoveUpdate]);

  const joinGame = async (name: string, role: Role) => {
    unlockAudio();
    const { joinGame } = await import('./services/firebase');
    const newPlayer = await joinGame(name, role);
    // Save Session
    localStorage.setItem('office_rebellion_pid', newPlayer.id);
    setMe(newPlayer);
    setShowInstructions(true);
    playSfx('join');
  };

  const handleMove = (x: number, y: number) => {
    if (!me) return;
    if (!gameState.players.some(player => player.id === me.id)) {
      ensureMeOnServer();
    }
    const now = Date.now();
    // Optimistic Update
    // IMPORTANT: Clear lastAction on move so we don't re-trigger attack animations
    const updatedMe = { ...me, x, y, lastUpdate: now, lastAction: undefined };
    setMe(updatedMe); // Update local "me" immediately for smoothness
    scheduleMoveSync(x, y);
  };

  // Track local ult cooldown to prevent spamming the visual effect
  const lastUltTimeRef = useRef<number>(0);

  const handleAttack = async () => {
    if (!me) return;
    unlockAudio();
    if (!gameState.players.some(player => player.id === me.id)) {
      ensureMeOnServer();
    }
    const config = ROLE_CONFIG[me.role];
    const now = Date.now();

    // Check for Ultimate
    // Threshold is 1000 Energy
    const isScoreReady = (me.energy || 0) >= 1000;

    // Validate Attack Range
    // Only apply range check if NOT using Ultimate (Ults might be full screen or have different rules)
    // For now, let's say normal attacks need range, but Ults (isScoreReady) are map-wide or have larger range?
    // User request: "Boss not in range should not be hit". Assuming this applies to normal attacks.
    if (!isScoreReady) {
      const dist = Math.sqrt(
        Math.pow(me.x - gameState.abao.position.x, 2) +
        Math.pow(me.y - gameState.abao.position.y, 2)
      );
      if (dist > ATTACK_RANGE) {
        // Too far to hit!
        // Maybe trigger a "Miss" visual loop? For now just do nothing.
        return;
      }
    }

    // Determine if we should trigger the Visual Ultimate Effect
    // Cooldown: 10 seconds
    const canTriggerVisual = isScoreReady && (now - lastUltTimeRef.current > 10000);

    const baseDamage = config?.attack || 10;
    // Damage is always 3x if energy is high enough
    const damage = isScoreReady ? baseDamage * 3 : baseDamage;

    // Action determines visual effect
    const action = canTriggerVisual ? 'ULTIMATE' : 'ATTACK';

    if (canTriggerVisual) {
      lastUltTimeRef.current = now;
    } else {
      playSfx('attack');
    }

    // Update Score (Contribution) - Always increases
    const newScore = me.score + damage;

    // Update Energy (Ultimate Charge) - Resets if Ult used, otherwise increases
    // If we just triggered an Ult (visual or just damage boost), we consume energy
    // BUT user requested: "should reset progress bar to 0".
    // Let's assume using the Ult (hitting while ready) consumes it.
    // If isScoreReady (Energy >= 1000), we consume 1000 energy or reset to 0?
    // "Reset to 0" usually implies consuming it all.
    const newEnergy = isScoreReady ? 0 : (me.energy || 0) + damage;

    const updatedMe = { ...me, score: newScore, energy: newEnergy, lastAction: action, lastUpdate: now };
    setMe(updatedMe);

    import('./services/firebase').then(({ attackAbaoWithTransaction, updatePlayerScore, setAbaoTaunt }) => {
      // Send updates
      attackAbaoWithTransaction(damage, me.id);
      updatePlayerScore(me.id, updatedMe.score, updatedMe.energy, action);

      // AI Taunt Trigger
      if (Math.random() > 0.8 || canTriggerVisual) {
        const context = canTriggerVisual ? `被${me.name}使用了大絕招「${config.ultName}」重創！` : "正在被同事們丟咖啡和搞破壞";
        getAbaoTaunt(context).then(taunt => {
          setAbaoTaunt(taunt);
        });
      }
    });
  };

  if (!me) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center py-12 px-4 text-white overflow-y-auto">
        <CharacterSelector onSelect={joinGame} />
      </div>
    );
  }

  const scaleFactor = Math.min(1, (windowWidth - 32) / OFFICE_WIDTH);
  const isUltReady = (me.energy || 0) >= 1000;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-transparent overflow-hidden touch-none text-white font-body">
      {/* 遊戲主要區域 */}
      <div className="flex-grow relative flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-3xl flex flex-col md:flex-row md:flex-nowrap items-start md:items-end justify-between gap-5 mb-6 px-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.4em]">
              <span className="text-orange-400 font-bold">Office Rebellion</span>
              <span className="h-1 w-1 rounded-full bg-orange-400"></span>
              <span className="text-slate-400 font-semibold">Co-op Raid</span>
            </div>
            <h1 className="font-display text-5xl md:text-6xl leading-none text-white">ABAO BASH</h1>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
              <span className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                線上同事: {gameState.players.length}
              </span>
              <span className="text-slate-600">/</span>
              <span className="flex items-center gap-2">
                <i className="fa-solid fa-building text-[10px]" aria-hidden="true"></i>
                {gameState.officeId}
              </span>
              <button
                onClick={() => setShowInstructions(!showInstructions)}
                className="text-[10px] uppercase tracking-[0.2em] bg-white/5 hover:bg-white/10 px-3 py-1 rounded-full border border-white/10 transition-colors"
              >
                <i className="fa-solid fa-circle-info mr-2" aria-hidden="true"></i>
                遊戲說明
              </button>
            </div>
          </div>
          <div className="flex flex-col items-start md:items-end gap-2 w-full md:w-auto">
            <div className="min-h-[24px] w-full flex md:justify-end">
              <div
                className={`bg-orange-500/20 text-orange-200 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.3em] border border-orange-400/40 transition-opacity ${isUltReady ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                aria-hidden={!isUltReady}
              >
                大絕招已就緒：{ROLE_CONFIG[me.role].ultName}！
              </div>
            </div>
          </div>
        </div>

        <div
          className="relative rounded-3xl overflow-hidden origin-top glass-panel glow-frame"
          style={{
            transform: `scale(${scaleFactor})`,
            width: OFFICE_WIDTH,
            height: OFFICE_HEIGHT,
            marginBottom: (scaleFactor < 1) ? -(OFFICE_HEIGHT * (1 - scaleFactor)) : 0
          }}
        >
          <OfficeCanvas
            gameState={gameState}
            me={me}
            onMove={handleMove}
            onAttack={handleAttack}
          />

          {/* 遊戲結束畫面 */}
          {gameState.isGameOver && (
            <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center text-center p-6 z-50">
              <div className="h-16 w-16 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-200 text-3xl mb-4">
                <i className="fa-solid fa-trophy" aria-hidden="true"></i>
              </div>
              <h2 className="font-display text-5xl md:text-6xl text-emerald-400 mb-4 tracking-[0.2em] uppercase">阿寶下台</h2>
              <p className="text-lg text-slate-300 mb-8 max-w-md">大家辛苦了！辦公室終於恢復了短暫的寧靜。</p>
              <button
                onClick={async () => {
                  unlockAudio();
                  playSfx('reset');
                  const { resetGame } = await import('./services/firebase');
                  await resetGame();
                  // Keep the current character and name, just reset the local score for UI
                  if (me) {
                    setMe({ ...me, score: 0 });
                  }
                }}
                className="px-10 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-full font-black text-lg tracking-[0.3em] uppercase transition-transform active:scale-95 shadow-lg shadow-emerald-500/30"
              >
                直接原角色開戰
              </button>
            </div>
          )}

          {/* 遊戲說明彈窗 */}
          {showInstructions && (
            <div className="absolute inset-0 z-40 flex items-center justify-center p-6 pointer-events-none">
              <div className="glass-panel border border-white/10 p-8 rounded-3xl shadow-2xl max-w-sm pointer-events-auto animate-rise-in">
                <h3 className="text-2xl font-black mb-4 flex items-center gap-2">
                  <i className="fa-solid fa-circle-info text-orange-300" aria-hidden="true"></i> 如何造反？
                </h3>
                <ul className="space-y-4 text-gray-100 text-sm">
                  <li className="flex gap-3 text-white">
                    <kbd className="px-2 py-1 bg-white text-slate-900 rounded font-bold h-fit shadow-md">WASD</kbd>
                    <span>或是方向鍵來在辦公室內移動。</span>
                  </li>
                  <li className="flex gap-3 text-white">
                    <kbd className="px-2 py-1 bg-white text-slate-900 rounded font-bold h-fit shadow-md">點擊 / 觸控</kbd>
                    <span>點擊地面可自動走向該位置。</span>
                  </li>
                  <li className="flex gap-3 text-white">
                    <kbd className="px-4 py-1 bg-white text-slate-900 rounded font-bold h-fit shadow-md">空白鍵</kbd>
                    <span>靠近阿寶發動職位特技。當貢獻度達到 1000 時，將自動發動全螢幕大絕招！</span>
                  </li>
                  <li className="bg-slate-900/60 p-4 rounded-xl border border-white/10">
                    <div className="text-yellow-300 font-bold mb-1 flex items-center gap-2">
                      <i className="fa-solid fa-users" aria-hidden="true"></i> 如何連線同事？
                    </div>
                    <p className="text-slate-200 leading-relaxed">
                      連結至同一資料庫即可在同一個辦公室看到彼此！
                    </p>
                  </li>
                </ul>
                <button
                  onClick={() => setShowInstructions(false)}
                  className="w-full mt-6 py-3 bg-orange-500 text-slate-950 rounded-xl font-black uppercase tracking-[0.2em] hover:bg-orange-400 transition-colors shadow-lg shadow-orange-500/30 pointer-events-auto"
                >
                  知道了，開始造反！
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Mobile controls outside of scaled container */}
        <MobileControls onAttack={handleAttack} />
      </div>

      {/* 側邊欄 */}
      <div className="w-full md:w-80 glass-panel border-l border-white/5 p-6 pb-32 md:pb-6 flex flex-col">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-orange-300">
          <i className="fa-solid fa-hand-fist" aria-hidden="true"></i>
          造反排行榜
        </h2>
        <div className="flex-grow space-y-3 overflow-y-auto pr-2 custom-scrollbar">
          {gameState.players
            .sort((a, b) => b.score - a.score)
            .map((p, idx) => {
              const roleTint = ROLE_CONFIG[p.role]?.chip ?? 'bg-slate-900/40 border-white/10';
              const roleAccent = ROLE_CONFIG[p.role]?.accent ?? 'text-slate-200';
              const roleDot = roleAccent.replace('text-', 'bg-');
              return (
                <div key={p.id} className={`flex items-center justify-between p-3 rounded-lg transition-colors border ${p.id === me.id ? 'bg-orange-500/10 border-orange-400/50' : 'bg-slate-950/30 border-white/10 hover:border-white/20'}`}>
                  <div className="flex items-center gap-3">
                  <div className="w-4 text-[10px] font-mono text-gray-500">{idx + 1}</div>
                  <RoleIcon role={p.role} className="h-10 w-10" />
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-sm truncate w-24 text-white">
                      <span className={`h-1.5 w-1.5 rounded-full ${roleDot}`}></span>
                      <span>{p.name}</span>
                    </div>
                    <div className={`mt-1 inline-flex items-center px-2 py-0.5 rounded-full text-[9px] uppercase tracking-widest border ${roleTint} ${roleAccent}`}>{p.role}</div>
                  </div>
                </div>
                  <div className="font-mono font-black text-yellow-300">{p.score}</div>
                </div>
              );
            })}
        </div>

        <div className="mt-8 space-y-4">
          <div className="bg-slate-950/30 border border-white/10 rounded-lg px-3 py-2 flex items-center justify-between">
            <span className="text-[10px] text-emerald-300 font-semibold tracking-[0.2em] uppercase">Sync Status</span>
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
