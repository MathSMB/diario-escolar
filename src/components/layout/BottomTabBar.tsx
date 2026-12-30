import React from 'react';
import { TabType } from '../../types';
import { NAV_AREAS, getAreaOf } from '../../config/navigation';

interface Props {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
}

export const BottomTabBar: React.FC<Props> = ({ activeTab, onSelectTab }) => {
  const activeArea = getAreaOf(activeTab);

  return (
    <nav
      aria-label="Navegação móvel ergonômica"
      className="block md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-lg border-t border-border-linen shadow-[0_-8px_24px_rgba(61,58,56,0.06)] px-2 py-1.5 transition-all"
    >
      <div className="max-w-lg mx-auto flex items-center justify-around">
        {NAV_AREAS.map((area) => {
          const Icon = area.icon;
          const isActive = activeArea.id === area.id;
          return (
            <button
              key={area.id}
              onClick={() => {
                if (!isActive) onSelectTab(area.pages[0].id);
              }}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-all duration-200 min-w-[64px] ${
                isActive
                  ? 'text-warm-terracotta scale-105 font-semibold'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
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
        })}
      </div>
    </nav>
  );
};
