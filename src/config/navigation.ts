import {
  Home,
  CalendarDays,
  GraduationCap,
  Activity,
  HeartPulse,
  CheckSquare,
  Sparkles,
  FolderLock,
} from 'lucide-react';
import type { ElementType } from 'react';
import { TabType } from '../types';

export interface NavPage {
  id: TabType;
  label: string;
  icon: ElementType;
}

export interface NavArea {
  id: string;
  label: string;
  tooltip: string;
  icon: ElementType;
  /** Telas da área. A primeira é a que abre ao tocar na área. */
  pages: NavPage[];
}

/** Fonte única da navegação: o menu do computador e a barra do celular leem daqui. */
export const NAV_AREAS: NavArea[] = [
  {
    id: 'today',
    label: 'Hoje',
    tooltip: 'Visão Geral & Hub do Dia',
    icon: Home,
    pages: [{ id: 'today', label: 'Hoje', icon: Home }],
  },
  {
    id: 'routine',
    label: 'Rotina',
    tooltip: 'Escola, Atividades & Tarefas',
    icon: CalendarDays,
    pages: [
      { id: 'education', label: 'Escola', icon: GraduationCap },
      { id: 'activities', label: 'Atividades', icon: Activity },
      { id: 'productivity', label: 'Tarefas', icon: CheckSquare },
    ],
  },
  {
    id: 'health',
    label: 'Saúde',
    tooltip: 'Doses, Receitas & Vacinas',
    icon: HeartPulse,
    pages: [{ id: 'health', label: 'Saúde', icon: HeartPulse }],
  },
  {
    id: 'memories',
    label: 'Memórias',
    tooltip: 'Álbum, Artes & Conquistas',
    icon: Sparkles,
    pages: [{ id: 'memories', label: 'Memórias', icon: Sparkles }],
  },
  {
    id: 'documents',
    label: 'Cofre',
    tooltip: 'Documentos & Contratos Seguros',
    icon: FolderLock,
    pages: [{ id: 'documents', label: 'Cofre', icon: FolderLock }],
  },
];

export const getAreaOf = (tab: TabType): NavArea =>
  NAV_AREAS.find((area) => area.pages.some((page) => page.id === tab)) ?? NAV_AREAS[0];
