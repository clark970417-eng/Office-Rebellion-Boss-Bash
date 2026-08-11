
import React, { useState } from 'react';
import { Role } from '../types';
import { ROLE_CONFIG } from '../constants';
import { RoleIcon } from './roleIcons';

interface Props {
  onSelect: (name: string, role: Role) => void;
}

const CharacterSelector: React.FC<Props> = ({ onSelect }) => {
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState<Role>(Role.BEAUTY);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSelect(name, selectedRole);
    }
  };

  return (
    <div className="glass-panel glow-frame relative w-full max-w-md rounded-3xl p-6 md:p-7 text-white animate-rise-in">
      <div className="absolute inset-x-6 top-0 h-[2px] bg-gradient-to-r from-transparent via-orange-400/70 to-transparent"></div>

      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.35em] text-orange-400">Office Rebellion</div>
          <h1 className="font-display text-5xl md:text-6xl leading-none text-white">ABAO BASH</h1>
          <p className="text-sm text-slate-300 mt-2">合作擊倒阿寶，搶回辦公室主控權。</p>
        </div>
        <div className="h-12 w-12 rounded-2xl border border-orange-400/40 bg-orange-500/10 flex items-center justify-center text-orange-300 shadow-inner">
          <i className="fa-solid fa-briefcase text-xl" aria-hidden="true"></i>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-[0.2em]">你的江湖稱號</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="例如：薪水小偷"
            className="w-full px-4 py-3 bg-slate-950/80 border border-white/10 focus:border-orange-400/60 focus:bg-slate-950 rounded-2xl outline-none transition-all text-base font-semibold text-white placeholder:text-slate-600"
            maxLength={12}
            required
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-400 mb-3 uppercase tracking-[0.2em]">選擇你的職業</label>
          <div className="grid grid-cols-2 gap-3">
            {Object.values(Role).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setSelectedRole(role)}
                className={`group flex items-center gap-3 p-3 rounded-2xl border transition-all active:scale-95 ${selectedRole === role
                  ? `${ROLE_CONFIG[role].chip} ring-2 ring-orange-400/30 shadow-lg`
                  : 'border-white/5 bg-slate-900/40 hover:border-white/15'
                  }`}
              >
                <RoleIcon role={role} className="h-12 w-12" />
                <div className="text-left">
                  <div className="text-sm font-bold text-white">{role}</div>
                  <div className="text-[10px] uppercase tracking-widest text-slate-400">ATK {ROLE_CONFIG[role].attack}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900/40 p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-orange-300">
              <i className="fa-solid fa-bolt" aria-hidden="true"></i>
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none mb-1">普通攻擊</div>
              <div className="text-sm font-semibold text-white">
                {ROLE_CONFIG[selectedRole].special} <span className="text-[11px] text-slate-400">+{ROLE_CONFIG[selectedRole].attack} 傷</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 pt-3 border-t border-white/10">
            <div className="h-10 w-10 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-yellow-300">
              <i className="fa-solid fa-fire" aria-hidden="true"></i>
            </div>
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] leading-none mb-1">最強大絕 (1000分)</div>
              <div className="text-sm font-semibold text-white">
                {ROLE_CONFIG[selectedRole].ultName} <span className="text-[11px] text-slate-400">3 倍傷</span>
              </div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3.5 bg-orange-500 hover:bg-orange-400 text-slate-950 rounded-2xl font-black text-lg tracking-[0.2em] uppercase shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 group"
        >
          <span>開始造反</span>
          <i className="fa-solid fa-arrow-right text-xs group-hover:translate-x-1 transition-transform" aria-hidden="true"></i>
        </button>
      </form>

      <div className="mt-5 flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em]">
        <span>Multi-tab Sync</span>
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          Live
        </span>
      </div>
    </div>
  );
};

export default CharacterSelector;
