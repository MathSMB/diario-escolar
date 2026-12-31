import React from 'react';
import { Camera } from 'lucide-react';
import { TabType } from '../../types';
import { NAV_AREAS, NavArea, getAreaOf } from '../../config/navigation';

interface Props {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  onRegisterMoment: () => void;
}

export const BottomTabBar: React.FC<Props> = ({ activeTab, onSelectTab, onRegisterMoment }) => {
  const activeArea = getAreaOf(activeTab);

  const middle = Math.ceil(NAV_AREAS.length / 2);

  const renderArea = (area: NavArea) => {
    const Icon = area.icon;
    const isActive = activeArea.id === area.id;
    return (
      <button
        key={area.id}
        onClick={() => {
          if (!isActive) onSelectTab(area.pages[0].id);
        }}
        className={`flex flex-col items-center justify-center py-1.5 px-2 rounded-2xl transition-all duration-200 min-w-[60px] ${
          isActive
            ? 'text-warm-terracotta scale-105 font-semibold'
            : 'text-ink-muted hover:text-ink'
        }`}
      >
        <div
          className={`w-8 h-8 shrink-0 rounded-xl flex items-center justify-center transition-colors ${
            isActive ? 'bg-warm-peach-light' : 'bg-transparent'
          }`}
        >
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-[10px] font-sans mt-0.5 tracking-tight">
          {area.label}
        </span>
      </button>
    );
  };

  return (
    <nav
      aria-label="Navegação móvel ergonômica"
      className="block md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-lg border-t border-border-linen shadow-[0_-8px_24px_rgba(61,58,56,0.06)] px-2 py-1.5 transition-all"
    >
      <div className="max-w-lg mx-auto flex items-center justify-around">
        {NAV_AREAS.slice(0, middle).map(renderArea)}

        <button
          type="button"
          onClick={onRegisterMoment}
          className="flex flex-col items-center justify-center px-2 text-warm-terracotta-dark"
        >
          <div className="w-12 h-12 shrink-0 -mt-5 rounded-2xl bg-warm-terracotta text-white flex items-center justify-center shadow-warm-md border-4 border-surface">
            <Camera className="w-5 h-5" />
          </div>
          <span className="text-[10px] font-sans font-semibold tracking-tight">Registrar</span>
        </button>

        {NAV_AREAS.slice(middle).map(renderArea)}
      </div>
    </nav>
  );
};
