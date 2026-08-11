
import React, { useState } from 'react';
import { 
  BeautyIcon, 
  JiaowuIcon, 
  XuewuIcon, 
  HRIcon, 
  ChunaIcon, 
  MeigongIcon 
} from './components/SVGIcons';
import { IconData } from './types';

const ICONS: IconData[] = [
  {
    id: 'beauty',
    name: '美女',
    role: 'Beauty',
    description: '拟人化女性角色，短头发、俐落妆感，穿时尚职场服饰。表情自信俏皮。',
    color: '#FF6B6B',
    component: BeautyIcon
  },
  {
    id: 'jiaowu',
    name: '教务',
    role: 'JIAOWU',
    description: '拟人化教务角色，戴圆框眼镜，手上持有课表夹。衬衫整齐、表情认真专注。',
    color: '#2ECC71',
    component: JiaowuIcon
  },
  {
    id: 'xuewu',
    name: '学务',
    role: 'XUEWU',
    description: '拟人化学务角色，表情严肃、手持小喇叭。制服感衬衫，姿势偏指挥。',
    color: '#E67E22',
    component: XuewuIcon
  },
  {
    id: 'hr',
    name: '人资',
    role: 'HR',
    description: '拟人化人资角色，手持文件夹，表情冷静理性、带有一点压迫感。',
    color: '#3498DB',
    component: HRIcon
  },
  {
    id: 'chuna',
    name: '出纳',
    role: 'CHUNA',
    description: '拟人化出纳角色，手持钱袋，表情谨慎、眼神精明，衣着干净。',
    color: '#F1C40F',
    component: ChunaIcon
  },
  {
    id: 'meigong',
    name: '美工',
    role: 'MEIGONG',
    description: '拟人化美工角色，发型叛逆，手持画笔，表情创意十足。',
    color: '#9B59B6',
    component: MeigongIcon
  }
];

const App: React.FC = () => {
  const [selectedIcon, setSelectedIcon] = useState<IconData | null>(null);

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center">
      {/* Header */}
      <header className="mb-12 text-center max-w-2xl">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Staff HUD Asset Gallery
        </h1>
        <p className="text-gray-400 text-lg">
          High-contrast, flat vector Game HUD icons designed for institutional roles. 
          Each icon adheres to a 512x512 circular badge composition.
        </p>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-6xl">
        {ICONS.map((icon) => (
          <div 
            key={icon.id}
            className="group relative bg-gray-900/50 border border-gray-800 rounded-3xl p-6 transition-all duration-300 hover:border-blue-500/50 hover:bg-gray-800/80 cursor-pointer overflow-hidden"
            onClick={() => setSelectedIcon(icon)}
          >
            {/* HUD Scanline Effect on Hover */}
            <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />
            
            {/* SVG Container */}
            <div className="relative z-10 aspect-square w-full mb-6">
              <icon.component />
            </div>

            {/* Info */}
            <div className="relative z-10 flex flex-col items-center">
              <span 
                className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-2"
                style={{ backgroundColor: `${icon.color}22`, color: icon.color, border: `1px solid ${icon.color}44` }}
              >
                {icon.role}
              </span>
              <h2 className="text-2xl font-bold text-white mb-3">{icon.name}</h2>
              <p className="text-gray-400 text-sm text-center leading-relaxed line-clamp-2">
                {icon.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Modal / Overlay for details */}
      {selectedIcon && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm transition-all"
          onClick={() => setSelectedIcon(null)}
        >
          <div 
            className="bg-gray-900 border-2 border-white/10 rounded-[3rem] p-8 max-w-xl w-full flex flex-col items-center relative"
            onClick={e => e.stopPropagation()}
          >
            <button 
              className="absolute top-6 right-6 text-gray-500 hover:text-white transition-colors"
              onClick={() => setSelectedIcon(null)}
            >
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="w-80 h-80 mb-8">
              <selectedIcon.component />
            </div>

            <span 
              className="px-4 py-2 rounded-full text-sm font-bold uppercase tracking-widest mb-4"
              style={{ backgroundColor: `${selectedIcon.color}22`, color: selectedIcon.color, border: `1px solid ${selectedIcon.color}44` }}
            >
              {selectedIcon.role}
            </span>
            <h2 className="text-4xl font-bold mb-4">{selectedIcon.name}</h2>
            <p className="text-gray-300 text-center text-lg leading-relaxed max-w-md">
              {selectedIcon.description}
            </p>
            
            <div className="mt-8 flex gap-4 w-full">
              <button 
                className="flex-1 py-4 bg-white text-black font-bold rounded-2xl hover:bg-gray-200 transition-colors"
                onClick={() => setSelectedIcon(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer Info */}
      <footer className="mt-20 pb-12 text-gray-600 text-sm uppercase tracking-[0.2em]">
        Vector HUD Assets • 512x512 Standard • No Text Output
      </footer>
    </div>
  );
};

export default App;
