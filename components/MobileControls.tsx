
import React from 'react';

interface Props {
    onAttack: () => void;
}

const MobileControls: React.FC<Props> = ({ onAttack }) => {

    return (
        <div className="fixed bottom-8 right-6 pointer-events-none z-[100] md:hidden">
            {/* Attack Button */}
            <button
                className="w-24 h-24 bg-gradient-to-br from-orange-500 to-red-500 active:scale-90 backdrop-blur-md rounded-full border-4 border-orange-300/40 shadow-2xl flex items-center justify-center text-white pointer-events-auto transition-all"
                onPointerDown={(e) => {
                    e.preventDefault();
                    onAttack();
                }}
            >
                <div className="flex flex-col items-center">
                    <i className="fa-solid fa-bolt text-3xl" aria-hidden="true"></i>
                    <span className="text-[10px] font-black uppercase tracking-widest mt-1">攻擊</span>
                </div>
            </button>
        </div>
    );
};

export default MobileControls;
