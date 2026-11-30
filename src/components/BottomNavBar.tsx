import React from 'react';
import { BookOpen, CheckSquare, Lightbulb, User } from 'lucide-react';
import { AppMode, AppTab } from '../types/models';

interface BottomNavBarProps {
  appMode: AppMode;
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  appMode,
  activeTab,
  onSelectTab,
}) => {
  return (
    <nav className="fixed bottom-3 left-0 right-0 max-w-[480px] mx-auto px-4 z-[999] pointer-events-none">
      <div className="pointer-events-auto bg-white/95 backdrop-blur-md p-2 rounded-2xl border border-slate-200/90 shadow-[0_12px_28px_-6px_rgba(0,0,0,0.15),0_8px_10px_-6px_rgba(0,0,0,0.08)] flex items-center justify-between gap-1.5">
        <button
          type="button"
          onClick={() => onSelectTab('profile')}
          className={`flex-1 min-h-[50px] py-1 px-1 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all duration-200 ${
            activeTab === 'profile'
              ? 'bg-[#00629b] text-white font-black shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-bold'
          }`}
        >
          <User className={`w-5 h-5 ${activeTab === 'profile' ? 'stroke-[2.5]' : ''}`} />
          <span className="text-[11.5px] truncate">Profil</span>
        </button>

        {appMode !== 'kontrol' && (
          <button
            type="button"
            onClick={() => onSelectTab('checklist')}
            className={`flex-1 min-h-[50px] py-1 px-1 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all duration-200 ${
              activeTab === 'checklist'
                ? 'bg-[#0d9488] text-white font-black shadow-md'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-bold'
            }`}
          >
            <CheckSquare className={`w-5 h-5 ${activeTab === 'checklist' ? 'stroke-[2.5]' : ''}`} />
            <span className="text-[11.5px] truncate">Checklist</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onSelectTab('evaluation')}
          className={`flex-1 min-h-[50px] py-1 px-1 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all duration-200 ${
            activeTab === 'evaluation'
              ? 'bg-[#0284c7] text-white font-black shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-bold'
          }`}
        >
          <Lightbulb className={`w-5 h-5 ${activeTab === 'evaluation' ? 'stroke-[2.5]' : ''}`} />
          <span className="text-[11.5px] truncate">Evaluasi</span>
        </button>

        {appMode !== 'kontrol' && (
          <button
            type="button"
            onClick={() => onSelectTab('infohub')}
            className={`flex-1 min-h-[50px] py-1 px-1 rounded-xl flex flex-col items-center justify-center gap-1 cursor-pointer transition-all duration-200 ${
              activeTab === 'infohub'
                ? 'bg-[#d97706] text-white font-black shadow-md'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-bold'
            }`}
          >
            <BookOpen className={`w-5 h-5 ${activeTab === 'infohub' ? 'stroke-[2.5]' : ''}`} />
            <span className="text-[11.5px] truncate">Info Hub</span>
          </button>
        )}
      </div>
    </nav>
  );
};
