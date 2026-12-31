import React from 'react';
import { Camera } from 'lucide-react';
import { TabType } from '../../types';
import { NAV_AREAS, getAreaOf } from '../../config/navigation';

interface Props {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  onRegisterMoment: () => void;
}

export const PlannerNavbar: React.FC<Props> = ({ activeTab, onSelectTab, onRegisterMoment }) => {
  const activeArea = getAreaOf(activeTab);

  return (
    <nav className="relative z-20 hidden md:block w-full bg-surface-subtle/90 backdrop-blur-md border-b border-border-linen px-3 sm:px-6 py-2 shadow-warm-sm transition-all">
      <div className="max-w-6xl mx-auto flex items-center justify-center gap-1 sm:gap-1.5 lg:gap-2">
        {NAV_AREAS.map((item) => {
          const Icon = item.icon;
          const isActive = activeArea.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (!isActive) onSelectTab(item.pages[0].id);
              }}
              title={item.tooltip}
              className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-2xl text-xs lg:text-sm font-sans font-medium transition-all duration-200 shrink-0 ${
                isActive
                  ? 'bg-surface text-warm-terracotta-dark shadow-warm-md border border-border-peach scale-[1.02] font-semibold'
                  : 'bg-transparent text-ink-muted hover:bg-surface/70 hover:text-ink border border-transparent'
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 shrink-0 ${
                  isActive ? 'text-warm-terracotta scale-110' : 'text-ink-light'
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onRegisterMoment}
          className="flex items-center gap-1.5 ml-1 sm:ml-2 px-3.5 py-2 rounded-2xl bg-warm-terracotta hover:bg-warm-terracotta-dark text-white text-xs lg:text-sm font-sans font-semibold shadow-warm-sm transition-colors shrink-0"
        >
          <Camera className="w-4 h-4" />
          <span>Registrar momento</span>
        </button>
      </div>
    </nav>
  );
};
