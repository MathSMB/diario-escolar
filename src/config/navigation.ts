import {
  Archive,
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
    id: 'school',
    label: 'Escola',
    tooltip: 'Aulas, Mochila, Notas & Recados',
    icon: GraduationCap,
    pages: [{ id: 'education', label: 'Escola', icon: GraduationCap }],
  },
  {
    id: 'routine',
    label: 'Rotina',
    tooltip: 'Tarefas & Atividades',
    icon: CalendarDays,
    pages: [
      { id: 'productivity', label: 'Tarefas', icon: CheckSquare },
      { id: 'activities', label: 'Atividades', icon: Activity },
    ],
  },
  {
    id: 'lookup',
    label: 'Consultar',
    tooltip: 'Saúde, Memórias & Cofre',
    icon: Archive,
    pages: [
      { id: 'health', label: 'Saúde', icon: HeartPulse },
      { id: 'memories', label: 'Memórias', icon: Sparkles },
      { id: 'documents', label: 'Cofre', icon: FolderLock },
    ],
  },
];

export const getAreaOf = (tab: TabType): NavArea =>
  NAV_AREAS.find((area) => area.pages.some((page) => page.id === tab)) ?? NAV_AREAS[0];
