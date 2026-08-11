
import React, { useEffect, useRef, useState } from 'react';
import { Player, GameState } from '../types';
import {
  OFFICE_WIDTH,
  OFFICE_HEIGHT,
  ROLE_CONFIG,
  PLAYER_SPEED,
  ATTACK_RANGE,
  getAbaoPhase
} from '../constants';
import { playSfx, unlockAudio } from '../services/sfx';
import AbaoAvatar from '../abao';
import { RoleIcon } from './roleIcons';

interface Props {
  gameState: GameState;
  me: Player;
  onMove: (x: number, y: number) => void;
  onAttack: () => void;
}

const OfficeCanvas: React.FC<Props> = ({ gameState, me, onMove, onAttack }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [keys, setKeys] = useState<Set<string>>(new Set());
  const [isHitting, setIsHitting] = useState(false);
  const [activeUlt, setActiveUlt] = useState<{ name: string, skill: string, timestamp: number } | null>(null);
  const [renderPositions, setRenderPositions] = useState<Record<string, { x: number; y: number }>>({});
  const targetPositionsRef = useRef<Record<string, { x: number; y: number }>>({});
  const [clickTarget, setClickTarget] = useState<{ x: number; y: number } | null>(null);
  const clickTargetRef = useRef<{ x: number; y: number } | null>(null);
  const lastAbaoSkillRef = useRef<string | null>(null);

  // Use refs to keep track of latest state without restarting interval
  const meRef = useRef(me);
  const abaoRef = useRef(gameState.abao);
  const isGameOverRef = useRef(gameState.isGameOver);
  const isHittingRef = useRef(isHitting);

  const lastProcessedActionTime = useRef<number>(0);

  const processedUltTimestamps = useRef<Set<number>>(new Set());

  useEffect(() => {
    const nextTargets: Record<string, { x: number; y: number }> = {};
    gameState.players.forEach((p) => {
      nextTargets[p.id] = p.id === me.id ? { x: me.x, y: me.y } : { x: p.x, y: p.y };
    });
    targetPositionsRef.current = nextTargets;
    setRenderPositions((prev) => {
      const next: Record<string, { x: number; y: number }> = {};
      Object.keys(nextTargets).forEach((id) => {
        next[id] = prev[id] ?? nextTargets[id];
      });
      return next;
    });
  }, [gameState.players, me.id, me.x, me.y]);

  useEffect(() => {
    let rafId = 0;
    const lerp = (start: number, end: number, alpha: number) => start + (end - start) * alpha;
    const tick = () => {
      setRenderPositions((prev) => {
        const targets = targetPositionsRef.current;
        const next: Record<string, { x: number; y: number }> = {};
        let hasChange = false;
        Object.keys(targets).forEach((id) => {
          const current = prev[id] ?? targets[id];
          const target = targets[id];
          if (id === me.id) {
            next[id] = target;
            if (Math.abs(target.x - current.x) > 0.1 || Math.abs(target.y - current.y) > 0.1) {
              hasChange = true;
            }
          } else {
            const x = lerp(current.x, target.x, 0.2);
            const y = lerp(current.y, target.y, 0.2);
            next[id] = { x, y };
            if (Math.abs(target.x - x) > 0.1 || Math.abs(target.y - y) > 0.1) {
              hasChange = true;
            }
          }
        });
        return hasChange ? next : prev;
      });
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [me.id]);

  useEffect(() => {
    meRef.current = me;
    abaoRef.current = gameState.abao;
    isGameOverRef.current = gameState.isGameOver;
    isHittingRef.current = isHitting;

    // Detect if anyone triggered an ultimate with a new timestamp
    const ultingPlayer = gameState.players.find(p => p.lastAction === 'ULTIMATE');
    if (ultingPlayer && !processedUltTimestamps.current.has(ultingPlayer.lastUpdate)) {
      const config = ROLE_CONFIG[ultingPlayer.role];
      const ts = ultingPlayer.lastUpdate;

      processedUltTimestamps.current.add(ts);
      setActiveUlt({
        name: ultingPlayer.name,
        skill: config?.ultName || '大絕招',
        timestamp: ts
      });
      playSfx('ultimate');
    }

    // Handle Active Skills (like Knockback)
    if (gameState.abao?.activeSkill === 'KNOCKBACK') {
      const dist = Math.sqrt(
        Math.pow(me.x - gameState.abao.position.x, 2) +
        Math.pow(me.y - gameState.abao.position.y, 2)
      );
      if (dist < 200) {
        // Push player away from Abao
        const angle = Math.atan2(me.y - gameState.abao.position.y, me.x - gameState.abao.position.x);
        const force = 100;
        const targetX = Math.min(Math.max(0, me.x + Math.cos(angle) * force), OFFICE_WIDTH - 60);
        const targetY = Math.min(Math.max(0, me.y + Math.sin(angle) * force), OFFICE_HEIGHT - 60);
        onMove(targetX, targetY);
      }
    }

    // React to attacks from ANYONE (for Boss Shake)
    // Find the most recent attack among all players
    let latestAttackTime = 0;
    gameState.players.forEach(p => {
      if ((p.lastAction === 'ATTACK' || p.lastAction === 'ULTIMATE') && p.lastUpdate > latestAttackTime) {
        latestAttackTime = p.lastUpdate;
      }
    });

    if (latestAttackTime > lastProcessedActionTime.current) {
      lastProcessedActionTime.current = latestAttackTime;
      setIsHitting(true);
      setTimeout(() => setIsHitting(false), 200);
    }
  }, [me, gameState.abao, gameState.isGameOver, isHitting, onMove, gameState.players]);

  useEffect(() => {
    const currentSkill = gameState.abao?.activeSkill ?? null;
    if (currentSkill && currentSkill !== lastAbaoSkillRef.current) {
      if (currentSkill === 'DODGE') {
        playSfx('dodge');
      } else if (currentSkill === 'KNOCKBACK') {
        playSfx('knockback');
      }
    }
    lastAbaoSkillRef.current = currentSkill;
  }, [gameState.abao?.activeSkill]);

  // Separate effect for clearing activeUlt to prevent re-renders from cancelling the timer
  useEffect(() => {
    if (activeUlt) {
      const timer = setTimeout(() => {
        setActiveUlt(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [activeUlt]);

  useEffect(() => {
    const handleDown = (e: KeyboardEvent) => {
      // Prevent scrolling with arrows/space
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      setKeys(prev => new Set(prev).add(e.code));
    };
    const handleUp = (e: KeyboardEvent) => setKeys(prev => {
      const next = new Set(prev);
      next.delete(e.code);
      return next;
    });
    window.addEventListener('keydown', handleDown);
    window.addEventListener('keyup', handleUp);
    return () => {
      window.removeEventListener('keydown', handleDown);
      window.removeEventListener('keyup', handleUp);
    };
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setActiveUlt(null);
        setIsHitting(false);
        setClickTarget(null);
        clickTargetRef.current = null;
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleVisibility);
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (isGameOverRef.current || !abaoRef.current) return;

      let dx = 0;
      let dy = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp')) dy -= PLAYER_SPEED;
      if (keys.has('KeyS') || keys.has('ArrowDown')) dy += PLAYER_SPEED;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) dx -= PLAYER_SPEED;
      if (keys.has('KeyD') || keys.has('ArrowRight')) dx += PLAYER_SPEED;

      if (dx !== 0 || dy !== 0) {
        const nextX = Math.min(Math.max(0, meRef.current.x + dx), OFFICE_WIDTH - 60);
        const nextY = Math.min(Math.max(0, meRef.current.y + dy), OFFICE_HEIGHT - 60);
        onMove(nextX, nextY);
        if (clickTargetRef.current) {
          clickTargetRef.current = null;
          setClickTarget(null);
        }
      } else if (clickTargetRef.current) {
        const target = clickTargetRef.current;
        const diffX = target.x - meRef.current.x;
        const diffY = target.y - meRef.current.y;
        const distance = Math.hypot(diffX, diffY);

        if (distance <= PLAYER_SPEED) {
          onMove(target.x, target.y);
          clickTargetRef.current = null;
          setClickTarget(null);
        } else {
          const stepX = (diffX / distance) * PLAYER_SPEED;
          const stepY = (diffY / distance) * PLAYER_SPEED;
          const nextX = Math.min(Math.max(0, meRef.current.x + stepX), OFFICE_WIDTH - 60);
          const nextY = Math.min(Math.max(0, meRef.current.y + stepY), OFFICE_HEIGHT - 60);
          onMove(nextX, nextY);
        }
      }

      if (keys.has('Space')) {
        const dist = Math.sqrt(
          Math.pow(meRef.current.x - abaoRef.current.position.x, 2) +
          Math.pow(meRef.current.y - abaoRef.current.position.y, 2)
        );
        if (dist < ATTACK_RANGE && !isHittingRef.current) {
          setIsHitting(true);
          onAttack();
          setTimeout(() => setIsHitting(false), 200);
        }
      }
    }, 50);
    return () => clearInterval(interval);
  }, [keys, onMove, onAttack]); // Keys changing still triggers re-sync with the interval, but 'me' updates don't reset it anymore

  if (!gameState.abao) return null;

  const abaoHealthPercent = (gameState.abao.hp / gameState.abao.maxHp) * 100;
  const phase = getAbaoPhase(gameState.abao.hp, gameState.abao.maxHp);
  const handleCanvasInteract = (event: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (isGameOverRef.current) return;
    if (!containerRef.current) return;
    if ('button' in event && event.button !== 0) return;
    unlockAudio();
    if ('touches' in event) {
      event.preventDefault();
    }
    const rect = containerRef.current.getBoundingClientRect();
    const scaleX = OFFICE_WIDTH / rect.width;
    const scaleY = OFFICE_HEIGHT / rect.height;
    const { clientX, clientY } = 'touches' in event
      ? { clientX: event.touches[0]?.clientX, clientY: event.touches[0]?.clientY }
      : { clientX: event.clientX, clientY: event.clientY };
    if (clientX == null || clientY == null) return;
    const rawX = (clientX - rect.left) * scaleX;
    const rawY = (clientY - rect.top) * scaleY;
    const centerX = Math.min(Math.max(30, rawX), OFFICE_WIDTH - 30);
    const centerY = Math.min(Math.max(30, rawY), OFFICE_HEIGHT - 30);
    clickTargetRef.current = { x: centerX - 30, y: centerY - 30 };
    setClickTarget({ x: centerX, y: centerY });
  };

  return (
    <div
      ref={containerRef}
      className={`relative bg-slate-950/60 shadow-inner overflow-hidden cursor-crosshair ${activeUlt ? 'ult-shake' : ''}`}
      onMouseDown={handleCanvasInteract}
      onTouchStart={handleCanvasInteract}
      style={{
        width: OFFICE_WIDTH,
        height: OFFICE_HEIGHT,
        backgroundImage: 'radial-gradient(circle at 18% 20%, rgba(59, 130, 246, 0.15), transparent 45%), radial-gradient(circle at 85% 15%, rgba(249, 115, 22, 0.2), transparent 35%), linear-gradient(180deg, rgba(15, 23, 42, 0.9), rgba(2, 6, 23, 0.95)), repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.05) 0, rgba(255, 255, 255, 0.05) 1px, transparent 1px, transparent 36px), repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.05) 0, rgba(255, 255, 255, 0.05) 1px, transparent 1px, transparent 36px)',
        backgroundSize: '100% 100%'
      }}
    >
      {/* 辦公室背景裝飾 */}
      <div className="absolute top-10 left-10 opacity-30 text-4xl text-slate-300">
        <i className="fa-solid fa-print" aria-hidden="true"></i>
      </div>
      <div className="absolute bottom-10 right-10 opacity-30 text-4xl text-slate-300">
        <i className="fa-solid fa-mug-hot" aria-hidden="true"></i>
      </div>
      <div className="absolute top-1/2 left-20 opacity-30 text-4xl text-slate-300">
        <i className="fa-solid fa-seedling" aria-hidden="true"></i>
      </div>
      <div className="absolute bottom-20 left-1/3 opacity-30 text-4xl text-slate-300">
        <i className="fa-solid fa-couch" aria-hidden="true"></i>
      </div>
      <div className="absolute top-1/4 right-20 opacity-30 text-4xl text-slate-300">
        <i className="fa-solid fa-desktop" aria-hidden="true"></i>
      </div>

      {/* 點擊目標標記 */}
      {clickTarget && (
        <div
          className="absolute pointer-events-none z-[1]"
          style={{
            left: clickTarget.x,
            top: clickTarget.y,
            transform: 'translate(-50%, -50%)'
          }}
        >
          <div className="absolute inset-0 w-10 h-10 rounded-full border-2 border-orange-400/60 animate-ping" />
          <div className="w-3 h-3 rounded-full bg-orange-400 shadow-md" />
        </div>
      )}
      {/* Top BOSS Health Bar */}
      <div className="absolute top-0 left-0 w-full z-50 px-4 py-2 pointer-events-none">
        <div className="flex flex-col w-full max-w-3xl mx-auto">
          <div className="flex justify-between items-end mb-1">
            <span className="text-white font-black text-lg md:text-xl tracking-[0.2em] uppercase font-display flex items-center gap-2 drop-shadow-md">
              <AbaoAvatar className="h-6 w-6 drop-shadow-[0_0_12px_rgba(56,189,248,0.25)]" />
              阿寶
              <span className="text-[10px] text-orange-200/80 font-semibold tracking-[0.2em] ml-1">
                {phase.label}{gameState.abao.isAngry ? ' / 憤怒' : ''}
              </span>
            </span>
            <span className="text-white font-mono font-bold text-xs opacity-70">{Math.ceil(gameState.abao.hp)} / {gameState.abao.maxHp}</span>
          </div>
          <div className="w-full h-6 bg-slate-950/80 rounded-full overflow-hidden border border-white/10 shadow-xl relative">
            <div
              className={`h-full transition-all duration-300 ease-out ${abaoHealthPercent > 50 ? 'bg-gradient-to-r from-red-600 to-red-500' : abaoHealthPercent > 20 ? 'bg-gradient-to-r from-orange-600 to-orange-500' : 'bg-gradient-to-r from-red-900 to-red-700 animate-pulse'}`}
              style={{ width: `${abaoHealthPercent}%` }}
            />
            {/* Glossy overlay */}
            <div className="absolute top-0 left-0 w-full h-1/2 bg-white/10 rounded-t-full" />
          </div>
        </div>
      </div>

      {/* 阿寶人物 */}
      <div
        className={`absolute transition-all duration-300 ease-out z-10 ${gameState.abao.isAngry ? 'scale-125' : ''} ${isHitting ? 'shake' : ''} ${gameState.abao.activeSkill === 'DODGE' ? 'opacity-30 blur-sm' : ''}`}
        style={{
          left: gameState.abao.position.x,
          top: gameState.abao.position.y,
          width: 80,
          height: 80,
          transform: 'translate(-50%, -50%)'
        }}
      >
        {/* Skill Effects */}
        {gameState.abao.activeSkill === 'KNOCKBACK' && (
          <div className="absolute inset-0 -m-20 border-8 border-red-500/50 rounded-full animate-ping scale-150" />
        )}
        <div className="relative flex flex-col items-center">
          {/* 血量條 (Removed - Moved to top) */}
          {/* 說話氣泡 */}
          <div
            key={gameState.abao.lastTaunt}
            className="absolute -top-10 left-1/2 -translate-x-1/2 w-48 pointer-events-none bubble-pop z-50"
          >
            <div className="relative w-fit max-w-[220px] bg-white/90 backdrop-blur-sm border-2 border-red-500 text-red-700 px-3 py-2 rounded-xl shadow-xl text-xs font-bold text-center leading-tight whitespace-normal">
              {gameState.abao.lastTaunt}
              {/* 氣泡小尾巴 */}
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-red-500"></div>
            </div>
          </div>
          <AbaoAvatar className="h-20 w-20 drop-shadow-[0_0_25px_rgba(245,158,11,0.25)]" />
        </div>
      </div>

      {/* 其他玩家 (同事) */}
      {gameState.players.map(p => {
        const energyPercent = Math.min(100, ((p.energy || 0) / 1000) * 100);
        const renderPos = renderPositions[p.id] ?? { x: p.x, y: p.y };
        const roleTint = ROLE_CONFIG[p.role]?.chip ?? 'bg-slate-900/40 border-white/10';
        const roleAccent = ROLE_CONFIG[p.role]?.accent ?? 'text-slate-200';
        const roleDot = roleAccent.replace('text-', 'bg-');
        return (
          <div
            key={p.id}
            className="absolute transition-all duration-150 flex flex-col items-center z-20 group"
            style={{
              left: renderPos.x,
              top: renderPos.y,
              width: 60,
              height: 60,
            }}
          >
            <div
              className={`flex items-center gap-1.5 text-[10px] font-bold rounded-full px-2.5 py-1 mb-1 whitespace-nowrap shadow-md border ${roleTint} ${p.id === me.id ? 'ring-1 ring-orange-400/40 text-orange-100' : 'text-slate-200'}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${roleDot}`}></span>
              <span>{p.name}</span>
              {p.id === me.id && <span className="text-[9px] text-orange-200/80">(你)</span>}
            </div>

            {/* 角色頭像 */}
            <div className="relative transition-transform group-hover:scale-110 active:scale-90 drop-shadow-md">
              <RoleIcon role={p.role} className="h-12 w-12" />

              {/* 集氣條 */}
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-14 h-2 bg-slate-800 rounded-full border border-white/10 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${energyPercent >= 100 ? 'bg-yellow-400 animate-pulse' : 'bg-emerald-400'}`}
                  style={{ width: `${energyPercent}%` }}
                />
              </div>
            </div>

            {p.lastAction === 'ATTACK' && (
              <div className="absolute -top-6 text-lg text-orange-300 animate-bounce">
                <i className="fa-solid fa-bolt" aria-hidden="true"></i>
              </div>
            )}

            {/* Visual Attack Ring for Remote Players */}
            {(p.lastAction === 'ATTACK' || p.lastAction === 'ULTIMATE') && (Date.now() - p.lastUpdate < 500) && (
              <div
                className={`absolute border-8 rounded-full animate-ping pointer-events-none opacity-50 ${(p.energy || 0) >= 1000 ? 'border-yellow-400 scale-200' : 'border-yellow-400 opacity-50'}`}
                style={{
                  left: '50%',
                  top: '50%',
                  width: (p.energy || 0) >= 1000 ? 250 : 120,
                  height: (p.energy || 0) >= 1000 ? 250 : 120,
                  transform: 'translate(-50%, -50%)'
                }}
              />
            )}

            {p.lastAction === 'ULTIMATE' && (
              <div className="absolute -top-12 flex flex-col items-center">
                <div className="bg-yellow-400 text-blue-900 px-2 py-0.5 rounded text-[8px] font-black uppercase mb-1 whitespace-nowrap animate-pulse border border-blue-900">
                  {ROLE_CONFIG[p.role]?.ultName}!!
                </div>
                <div className="text-3xl text-yellow-300 animate-spin-slow">
                  <i className="fa-solid fa-star" aria-hidden="true"></i>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* 大絕招全螢幕效果 */}
      {/* 大絕招背景特效 (不遮擋角色) */}
      {activeUlt && (
        <div className="absolute inset-0 z-[5] bg-orange-500/15 backdrop-blur-sm ult-flash pointer-events-none" />
      )}

      {/* 大絕招全螢幕文字 (最上層) */}
      {activeUlt && (
        <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center p-4 pointer-events-none">
          <div className="bg-yellow-400 text-slate-900 px-8 py-4 rounded-3xl border-4 border-white/80 shadow-2xl ult-text-pop">
            <div className="text-lg font-black uppercase tracking-[0.3em] mb-2 text-center opacity-80">{activeUlt.name} 施展了</div>
            <div className="text-5xl font-black uppercase tracking-[0.2em] font-display drop-shadow-lg">{activeUlt.skill}！</div>
          </div>
          <div className="mt-8 flex gap-4">
            <span className="text-4xl text-orange-300 animate-bounce"><i className="fa-solid fa-bolt" aria-hidden="true"></i></span>
            <span className="text-4xl text-yellow-300 animate-bounce [animation-delay:0.1s]"><i className="fa-solid fa-fire" aria-hidden="true"></i></span>
            <span className="text-4xl text-orange-300 animate-bounce [animation-delay:0.2s]"><i className="fa-solid fa-bolt" aria-hidden="true"></i></span>
          </div>
        </div>
      )}

      {/* 攻擊效果回饋 (Local Player) */}
      {(me.lastAction === 'ATTACK' || me.lastAction === 'ULTIMATE') && (Date.now() - me.lastUpdate < 300) && (
        <div
          className={`absolute border-8 rounded-full animate-ping pointer-events-none opacity-50 ${(me.energy || 0) >= 1000 ? 'border-yellow-400 scale-200' : 'border-yellow-400 opacity-50'}`}
          style={{
            left: me.x + 10,
            top: me.y + 10,
            width: (me.energy || 0) >= 1000 ? 250 : 120,
            height: (me.energy || 0) >= 1000 ? 250 : 120,
            transform: 'translate(-25%, -25%)'
          }}
        />
      )}
    </div>
  );
};

export default OfficeCanvas;
