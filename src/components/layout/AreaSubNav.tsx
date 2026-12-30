import React from 'react';
import { TabType } from '../../types';
import { getAreaOf } from '../../config/navigation';

interface Props {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
}

/** Alterna entre as telas de uma mesma área (ex.: Rotina → Escola, Atividades, Tarefas). */
export const AreaSubNav: React.FC<Props> = ({ activeTab, onSelectTab }) => {
  const area = getAreaOf(activeTab);
  if (area.pages.length < 2) return null;

  return (
    <nav
      aria-label={`Seções de ${area.label}`}
      className="flex items-center p-1 bg-canvas-sand rounded-2xl border border-border-linen text-xs sm:text-sm font-medium"
    >
      {area.pages.map((page) => {
        const Icon = page.icon;
        const isActive = page.id === activeTab;
        return (
          <button
            key={page.id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelectTab(page.id)}
            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl transition-all duration-200 ${
              isActive
                ? 'bg-surface text-ink font-semibold shadow-warm-sm border border-border-linen'
                : 'text-ink-muted hover:text-ink border border-transparent'
            }`}
          >
            <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-warm-terracotta' : 'text-ink-light'}`} />
            <span>{page.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
