import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFamily } from '../context/FamilyContext';
import { getWeekday } from '../utils/date';
import { nextDoseLabel } from '../utils/doses';
import {
  GraduationCap,
  Pill,
  CheckSquare,
  Backpack,
  Clock,
  CheckCircle2,
  Circle,
  Star,
  Sparkles,
  ArrowRight,
  BookOpen,
  MapPin,
  Bookmark,
  Camera,
  Check,
  Heart,
  Users,
  Settings,
  Edit2,
  Plus,
} from 'lucide-react';
import { TabType, Child } from '../types';
import { ChildProfileModal } from '../components/modules/ChildProfileModal';
import { FamilyManagerModal } from '../components/modules/FamilyManagerModal';

interface Props {
  onRegisterMoment: () => void;
  onNavigateTab?: (tab: TabType) => void;
}

export const TodayView: React.FC<Props> = ({ onNavigateTab, onRegisterMoment }) => {
  const { user } = useAuth();
  const {
    activeChild,
    selectedChildId,
    setSelectedChildId,
    children,
    addChild,
    updateChild,
    deleteChild,
    schedules,
    assessments,
    tasks,
    medications,
    notes,
    memories,
    toggleScheduleMaterial,
    toggleTask,
    logMedicationDose,
  } = useFamily();

  // Modal States
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [childToEdit, setChildToEdit] = useState<Child | null>(null);
  const [isFamilyManagerOpen, setIsFamilyManagerOpen] = useState(false);

  const handleSaveChild = (childData: Omit<Child, 'id'> | Child) => {
    if ('id' in childData && childData.id) {
      updateChild(childData as Child);
    } else {
      addChild(childData);
    }
  };

  const childName = activeChild ? activeChild.name : 'Família Unificada';

  const nameOf = (id: string) => children.find((c) => c.id === id)?.name ?? '';

  // Aulas do dia da semana atual
  const todaySchedules = schedules.filter(
    (s) =>
      (selectedChildId === 'all' || s.childId === selectedChildId) &&
      s.dayOfWeek === getWeekday()
  ).sort((a, b) => a.startTime.localeCompare(b.startTime));

  const upcomingAssessments = assessments.filter(
    (a) =>
      (selectedChildId === 'all' || a.childId === selectedChildId) && a.status === 'Agendado'
  );

  const todayTasks = tasks.filter(
    (t) => selectedChildId === 'all' || t.childId === selectedChildId
  );

  const childTasks = todayTasks.filter((t) => t.category === 'child');
  const pendingChildTasks = childTasks.filter((t) => !t.completed).length;

  const todayMaterials = todaySchedules.flatMap((s) =>
    s.materials.map((m) => ({ ...m, scheduleId: s.id, subject: s.subject }))
  );
  const readyMaterialsCount = todayMaterials.filter((m) => m.checked).length;

  const activeMed = medications.find(
    (m) =>
      (selectedChildId === 'all' || m.childId === selectedChildId) && m.isActive
  );

  const latestNote = notes[0];
  const latestMemory = memories.find(
    (m) => selectedChildId === 'all' || m.childId === selectedChildId
  );

  const [justLoggedDose, setJustLoggedDose] = React.useState(false);

  const handleQuickDose = () => {
    if (activeMed) {
      logMedicationDose(
        activeMed.id,
        user ? `${user.name.split(' ')[0]} (${user.role})` : 'Responsável'
      );
      setJustLoggedDose(true);
      setTimeout(() => setJustLoggedDose(false), 3000);
    }
  };

  const navigate = (tab: TabType) => {
    if (onNavigateTab) {
      onNavigateTab(tab);
    }
  };

  // Cartão da dose, só aparece quando há remédio em uso
  const medicationCard = activeMed && (
    <div className="p-4 rounded-2xl bg-warm-peach-light/60 border border-warm-peach shadow-warm-sm flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between text-xs text-ink-muted mb-1">
          <span className="font-bold text-warm-terracotta-dark font-mono">
            Próxima Dose: {nextDoseLabel(activeMed)}
          </span>
          <span className="badge-peach text-[10px] px-2 py-0.2 rounded-full font-medium">
            Farmácia
          </span>
        </div>
        <h4 className="font-serif text-sm font-semibold text-ink">
          {activeMed.name}
        </h4>
        <p className="text-xs text-ink-muted mt-0.5">
          Dose: <strong>{activeMed.dosage}</strong> ({activeMed.intervalHours} em {activeMed.intervalHours}h)
        </p>
      </div>

      <button
        onClick={handleQuickDose}
        disabled={justLoggedDose}
        className={`mt-3 w-full py-2 px-3 rounded-xl font-sans text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm ${
          justLoggedDose
            ? 'bg-calm-sage text-white'
            : 'bg-warm-terracotta hover:bg-warm-terracotta-dark text-white hover:scale-[1.02]'
        }`}
      >
        {justLoggedDose ? (
          <>
            <Check className="w-3.5 h-3.5" />
            <span>Dose Registrada!</span>
          </>
        ) : (
          <>
            <Sparkles className="w-3.5 h-3.5" />
            <span>Registrar Dose Tomada (1 Toque)</span>
          </>
        )}
      </button>
    </div>
  );

  return (
    <div className="space-y-6 sm:space-y-7">
      
      {/* 1. Unified Hero Planner Header & Context Switcher (Unificado em um único cartão) */}
      <div className="p-5 sm:p-7 rounded-3xl bg-surface border border-border-peach/70 shadow-warm-md relative overflow-hidden flex flex-col gap-5">
        {/* Top Decorative Line */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-warm-terracotta via-warm-peach to-calm-sage" />

        {/* Top Bar: Module Badge, Date & Gerenciar Família Button */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-warm-peach text-warm-terracotta-dark">
              Visão Hoje • Hub Central
            </span>
            <span className="text-xs text-ink-muted">
              {new Date().toLocaleDateString('pt-BR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
              })}
            </span>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {/* Gerenciar Família Button */}
            <button
              type="button"
              onClick={() => setIsFamilyManagerOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-canvas-sand hover:bg-surface border border-border-linen text-ink-muted hover:text-ink font-sans text-xs font-medium transition-all shadow-warm-sm"
              title="Gerenciar todos os membros e perfis da família"
            >
              <Settings className="w-3.5 h-3.5 text-warm-terracotta" />
              <span className="hidden sm:inline">Gerenciar Família</span>
            </button>
          </div>
        </div>

        {/* Center: Main Title & Active Child Info */}
        <div className="flex items-start sm:items-center gap-4">
          <div
            className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center font-serif font-bold text-xl sm:text-2xl shadow-warm-sm border border-border-linen shrink-0 transition-transform ${
              activeChild
                ? activeChild.avatarColor
                : 'bg-calm-slate/20 text-calm-slate-dark'
            }`}
          >
            {activeChild ? (activeChild.initials || activeChild.name.charAt(0)) : <Users className="w-6 h-6" />}
          </div>

          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-ink leading-tight">
              {selectedChildId === 'all'
                ? 'Rotina Integrada da Família'
                : `Dia de ${activeChild?.name || 'Helena'}`}
            </h2>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-ink-muted mt-0.5">
              {activeChild ? (
                <>
                  <span className="font-medium text-ink">
                    {[activeChild.age, activeChild.grade || activeChild.schoolName].filter(Boolean).join(' • ')}
                  </span>
                  <span>—</span>
                </>
              ) : (
                <>
                  <span className="font-medium text-ink">
                    {children.length} filhos reunidos
                  </span>
                  <span>—</span>
                </>
              )}
              <span>Prioridades imediatas, doses farmacêuticas e checklist do dia.</span>
            </div>
          </div>
        </div>

        {/* Bottom Row: Integrated Child Switcher Pills */}
        <div className="pt-3.5 border-t border-border-linen/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
            <span className="text-[11px] uppercase tracking-widest font-semibold text-ink-muted px-1 hidden sm:flex items-center gap-1.5 shrink-0">
              <Heart className="w-3.5 h-3.5 text-warm-terracotta" />
              Perfil Ativo:
            </span>

            {/* Child pills */}
            {children.map((child) => {
              const isSelected = selectedChildId === child.id;
              return (
                <div
                  key={child.id}
                  className={`group relative flex items-center rounded-2xl transition-all duration-300 shrink-0 ${
                    isSelected
                      ? 'bg-canvas-sand text-ink shadow-warm-md border border-border-peach scale-[1.02] ring-1 ring-warm-terracotta/30'
                      : 'bg-transparent text-ink-muted hover:bg-canvas-sand/60 hover:text-ink border border-transparent'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedChildId(child.id)}
                    className="flex items-center gap-2.5 px-3 py-1.5 text-left"
                  >
                    <div
                      className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center font-serif font-bold text-xs ${child.avatarColor}`}
                    >
                      {child.initials || child.name.charAt(0)}
                    </div>
                    <div className="text-left">
                      <div className="flex items-center gap-1">
                        <span className="font-semibold text-xs font-sans tracking-tight">
                          {child.name}
                        </span>
                        {isSelected && (
                          <span className="w-1.5 h-1.5 rounded-full bg-warm-terracotta animate-pulse" />
                        )}
                      </div>
                      <span className="text-[10px] text-ink-muted font-normal block truncate max-w-[100px]">
                        {child.age}
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setChildToEdit(child);
                      setIsProfileModalOpen(true);
                    }}
                    title={`Editar perfil de ${child.name}`}
                    className="p-1 mr-1.5 rounded-lg text-ink-light hover:text-warm-terracotta hover:bg-warm-peach/30 transition-all opacity-60 group-hover:opacity-100"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })}

            {/* Unified Family Button */}
            <button
              type="button"
              onClick={() => setSelectedChildId('all')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-2xl transition-all duration-300 shrink-0 ${
                selectedChildId === 'all'
                  ? 'bg-canvas-sand text-ink shadow-warm-md border border-border-peach scale-[1.02] ring-1 ring-warm-terracotta/30'
                  : 'bg-transparent text-ink-muted hover:bg-canvas-sand/60 hover:text-ink border border-transparent'
              }`}
            >
              <div className="w-6 h-6 shrink-0 rounded-full flex items-center justify-center bg-calm-slate/20 text-calm-slate-dark font-bold text-xs">
                <Users className="w-3.5 h-3.5" />
              </div>
              <div className="text-left">
                <span className="font-semibold text-xs font-sans tracking-tight block">
                  Família Unificada
                </span>
                <span className="text-[10px] text-ink-muted font-normal block">
                  Todos os filhos
                </span>
              </div>
            </button>

            {/* Quick Add Child Button */}
            <button
              type="button"
              onClick={() => {
                setChildToEdit(null);
                setIsProfileModalOpen(true);
              }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-2xl border border-dashed border-warm-peach text-warm-terracotta-dark bg-warm-peach/20 hover:bg-warm-peach/50 transition-all text-xs font-semibold shrink-0 shadow-warm-sm"
              title="Cadastrar novo filho(a)"
            >
              <Plus className="w-3.5 h-3.5 text-warm-terracotta" />
              <span>Filho(a)</span>
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-1.5 text-xs text-ink-muted font-serif italic pr-1">
            <Sparkles className="w-3.5 h-3.5 text-warm-terracotta" />
            <span>Filtro Instantâneo</span>
          </div>
        </div>
      </div>

      {/* 2. Executive Stat Pills Bar (O Dia em Números) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => navigate('education')}
          className="p-3 sm:p-3.5 rounded-2xl bg-surface border border-border-linen hover:border-calm-slate shadow-warm-sm flex items-center gap-2.5 sm:gap-3 transition-all text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-calm-slate-light text-calm-slate-dark flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-ink-muted block font-medium">Aulas Hoje</span>
            <span className="font-serif text-[15px] sm:text-lg font-bold text-ink leading-tight">
              {todaySchedules.length} {todaySchedules.length === 1 ? 'Aula' : 'Aulas'}
            </span>
          </div>
        </button>

        <button
          onClick={() => navigate('education')}
          className="p-3 sm:p-3.5 rounded-2xl bg-surface border border-border-linen hover:border-calm-sage shadow-warm-sm flex items-center gap-2.5 sm:gap-3 transition-all text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-canvas-sand text-ink-muted flex items-center justify-center shrink-0">
            <Backpack className="w-5 h-5 text-calm-sage" />
          </div>
          <div>
            <span className="text-[11px] text-ink-muted block font-medium">Mochila</span>
            <span className="font-serif text-[15px] sm:text-lg font-bold text-ink leading-tight">
              {readyMaterialsCount}/{todayMaterials.length} Prontos
            </span>
          </div>
        </button>

        <button
          onClick={() => navigate('productivity')}
          className="p-3 sm:p-3.5 rounded-2xl bg-surface border border-border-linen hover:border-calm-sage shadow-warm-sm flex items-center gap-2.5 sm:gap-3 transition-all text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-calm-sage-light text-calm-sage-dark flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-ink-muted block font-medium">Autonomia</span>
            <span className="font-serif text-[15px] sm:text-lg font-bold text-ink leading-tight">
              {pendingChildTasks} {pendingChildTasks === 1 ? 'Pendente' : 'Pendentes'}
            </span>
          </div>
        </button>

        <button
          onClick={() => navigate('health')}
          className="p-3 sm:p-3.5 rounded-2xl bg-surface border border-border-linen hover:border-warm-peach shadow-warm-sm flex items-center gap-2.5 sm:gap-3 transition-all text-left group"
        >
          <div className="w-10 h-10 rounded-xl bg-warm-peach-light text-warm-terracotta flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-ink-muted block font-medium">Remédio Ativo</span>
            <span className="font-serif text-[15px] sm:text-lg font-bold text-warm-terracotta leading-tight">
              {activeMed ? nextDoseLabel(activeMed) : 'Nenhum'}
            </span>
          </div>
        </button>
      </div>

      {/* 3. Aulas de hoje */}
      <div className="planner-card p-6 border-border-peach/50 bg-gradient-to-br from-surface via-surface to-canvas-sand/40">
        <div className="flex items-center justify-between pb-3 border-b border-border-linen mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-warm-terracotta" />
            <h3 className="font-serif text-lg font-semibold text-ink">Aulas de Hoje</h3>
          </div>
          <button
            type="button"
            onClick={() => navigate('education')}
            className="text-xs text-warm-terracotta font-serif italic hover:underline flex items-center gap-1 shrink-0"
          >
            <span>Ver grade</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {todaySchedules.length === 0 ? (
          <p className="text-xs text-ink-muted">Nenhuma aula cadastrada para hoje.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {todaySchedules.map((item) => {
              const missing = item.materials.filter((m) => !m.checked);
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-surface border border-border-linen shadow-warm-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-ink-muted mb-1">
                      <span className="font-bold text-ink font-mono whitespace-nowrap">
                        {item.startTime} - {item.endTime}
                      </span>
                      <span className="badge-slate text-[10px] px-2 py-0.2 rounded-full font-medium">
                        {item.room}
                      </span>
                    </div>
                    <h4 className="font-serif text-sm font-semibold text-ink">{item.subject}</h4>
                    <p className="text-xs text-ink-muted flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3 text-calm-slate" /> {item.teacher}
                      {selectedChildId === 'all' && ` • ${nameOf(item.childId)}`}
                    </p>
                  </div>
                  {item.materials.length > 0 && (
                    <span
                      className={`text-[10px] font-medium mt-3 block ${
                        missing.length ? 'text-warm-terracotta-dark' : 'text-calm-sage-dark'
                      }`}
                    >
                      {missing.length
                        ? `⚠️ Falta na mochila: ${missing.map((m) => m.name).join(', ')}`
                        : '✓ Tudo na mochila'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Escola: estudo e mochila. Depois, tarefas e momentos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-7 items-start">
        {/* Provas e trabalhos agendados */}
        <div className="planner-card p-6">
          <div className="flex items-center justify-between pb-3 border-b border-border-linen mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 shrink-0 rounded-xl bg-calm-slate-light text-calm-slate-dark flex items-center justify-center border border-border-linen">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-serif text-base font-semibold text-ink">Para Estudar</h4>
                <p className="text-[11px] text-ink-muted">Provas e trabalhos agendados</p>
              </div>
            </div>

            <button
              onClick={() => navigate('education')}
              className="text-xs text-warm-terracotta font-serif italic hover:underline flex items-center gap-1"
            >
              <span>Ver escola</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {upcomingAssessments.length === 0 && (
              <p className="text-xs text-ink-muted">Nenhuma prova ou trabalho agendado.</p>
            )}
            {upcomingAssessments.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl border bg-surface border-border-linen flex items-center justify-between gap-3"
              >
                <div>
                  <h5 className="text-xs font-sans font-medium text-ink">{item.title}</h5>
                  <span className="text-[10px] text-ink-muted">
                    {item.subject} • {item.type}
                    {selectedChildId === 'all' && ` • ${nameOf(item.childId)}`}
                  </span>
                </div>
                <span className="badge-slate text-[10px] font-semibold px-2 py-0.5 rounded-md shrink-0">
                  {item.date}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Checklist da Mochila */}
        <div className="planner-card p-6">
          <div className="flex items-center justify-between pb-3 border-b border-border-linen mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 shrink-0 rounded-xl bg-canvas-sand text-calm-sage-dark flex items-center justify-center border border-border-linen">
                <Backpack className="w-4 h-4 text-calm-sage" />
              </div>
              <div>
                <h4 className="font-serif text-base font-semibold text-ink">
                  Mochila de Hoje ({readyMaterialsCount}/{todayMaterials.length})
                </h4>
                <p className="text-[11px] text-ink-muted">Itens necessários para as aulas de hoje</p>
              </div>
            </div>

            <button
              onClick={() => navigate('education')}
              className="text-xs text-warm-terracotta font-serif italic hover:underline flex items-center gap-1"
            >
              <span>Ver grade</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {todayMaterials.length === 0 && (
              <p className="text-xs text-ink-muted">Nada para levar hoje.</p>
            )}
            {todayMaterials.map((mat) => (
              <button
                key={mat.id}
                onClick={() => toggleScheduleMaterial(mat.scheduleId, mat.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all border ${
                  mat.checked
                    ? 'bg-calm-sage-light/50 border-calm-sage/30 text-ink-muted line-through'
                    : 'bg-surface hover:bg-canvas-sand border-border-linen text-ink'
                }`}
              >
                {mat.checked ? (
                  <CheckCircle2 className="w-4 h-4 text-calm-sage shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-border-linen shrink-0" />
                )}
                <div>
                  <span className="text-xs font-sans font-medium block">{mat.name}</span>
                  <span className="text-[10px] text-ink-light block">{mat.subject}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Tarefas de Autonomia da Criança */}
        <div className="planner-card p-6">
          <div className="flex items-center justify-between pb-3 border-b border-border-linen mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 shrink-0 rounded-xl bg-warm-peach-light text-warm-terracotta flex items-center justify-center border border-border-peach">
                <Star className="w-4 h-4 fill-warm-peach stroke-warm-terracotta" />
              </div>
              <div>
                <h4 className="font-serif text-base font-semibold text-ink">
                  Autonomia de {childName}
                </h4>
                <p className="text-[11px] text-ink-muted">Hábitos e responsabilidades guiadas</p>
              </div>
            </div>

            <button
              onClick={() => navigate('productivity')}
              className="text-xs text-warm-terracotta font-serif italic hover:underline flex items-center gap-1"
            >
              <span>Ver todas</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {childTasks.length === 0 && (
              <p className="text-xs text-ink-muted">Nenhuma tarefa cadastrada.</p>
            )}
            {childTasks.map((task) => (
              <div
                key={task.id}
                onClick={() => toggleTask(task.id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  task.completed
                    ? 'bg-calm-sage-light/40 border-calm-sage/30 text-ink-muted'
                    : 'bg-surface hover:bg-canvas-sand/60 border-border-linen text-ink'
                }`}
              >
                <div className="flex items-center gap-3">
                  {task.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-calm-sage shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-border-linen hover:text-calm-sage shrink-0 transition-colors" />
                  )}
                  <div>
                    <h5
                      className={`text-xs font-sans font-medium ${
                        task.completed ? 'line-through text-ink-light' : 'text-ink'
                      }`}
                    >
                      {task.title}
                    </h5>
                    <span className="text-[10px] text-ink-muted">
                      Horário: {task.dueTime}
                    </span>
                  </div>
                </div>

                {task.rewardStars && (
                  <span className="badge-peach text-[10px] font-semibold px-2 py-0.2 rounded-md">
                    +{task.rewardStars} ⭐
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Registro de momentos */}
        <div className="planner-card p-6">
          <div className="flex items-center justify-between pb-3 border-b border-border-linen mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 shrink-0 rounded-xl bg-warm-peach-light text-warm-terracotta flex items-center justify-center border border-border-peach">
                <Camera className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-serif text-base font-semibold text-ink">Momentos</h4>
                <p className="text-[11px] text-ink-muted">Guarde o que vale recordar</p>
              </div>
            </div>

            <button
              onClick={() => navigate('memories')}
              className="text-xs text-warm-terracotta font-serif italic hover:underline flex items-center gap-1"
            >
              <span>Ver álbum</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {latestMemory && (
            <div className="mb-3">
              <span className="text-[10px] text-ink-muted block">Último registro • {latestMemory.date}</span>
              <h5 className="font-serif text-sm font-semibold text-ink leading-snug">{latestMemory.title}</h5>
            </div>
          )}
          <button
            type="button"
            onClick={onRegisterMoment}
            className="w-full py-2.5 px-3 rounded-xl bg-warm-terracotta hover:bg-warm-terracotta-dark text-white font-sans text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-sm"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Registrar momento</span>
          </button>
        </div>
      </div>

      {/* 5. Remédio em uso e último recado */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {medicationCard}

        {/* Quick Note Card */}
        {latestNote && (
          <div
            onClick={() => navigate('productivity')}
            className="planner-card p-5 sm:p-6 cursor-pointer hover:border-border-peach transition-all group flex flex-col justify-between min-h-[210px] overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-ink-muted mb-2.5">
                <span className="badge-peach text-[10px] font-semibold px-2.5 py-0.5 rounded-full shrink-0">
                  {latestNote.tags[0]}
                </span>
                <span className="text-[11px] text-ink-light truncate text-right">
                  {latestNote.createdAt}
                </span>
              </div>
              <h5 className="font-serif text-sm font-semibold text-ink group-hover:text-warm-terracotta transition-colors leading-snug line-clamp-2">
                {latestNote.title}
              </h5>
              <p className="text-xs text-ink-muted mt-2 line-clamp-2 font-sans leading-relaxed">
                {latestNote.content}
              </p>
            </div>
            <div className="pt-3 mt-3 border-t border-border-linen/70 flex items-center gap-1.5 text-xs font-serif italic text-warm-terracotta font-medium">
              <Bookmark className="w-3.5 h-3.5 shrink-0" />
              <span className="group-hover:translate-x-1 transition-transform">Abrir bloco de notas →</span>
            </div>
          </div>
        )}
      </div>

      {/* Child Profile Modal (Criar / Editar) */}
      <ChildProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        initialChild={childToEdit}
        onSave={handleSaveChild}
        onDelete={(id) => deleteChild(id)}
      />

      {/* Family Manager Overview Modal */}
      <FamilyManagerModal
        isOpen={isFamilyManagerOpen}
        onClose={() => setIsFamilyManagerOpen(false)}
        childrenList={children}
        selectedChildId={selectedChildId}
        onSelectChild={(id) => setSelectedChildId(id)}
        onOpenCreateChild={() => {
          setChildToEdit(null);
          setIsProfileModalOpen(true);
        }}
        onOpenEditChild={(child) => {
          setChildToEdit(child);
          setIsProfileModalOpen(true);
        }}
        onDeleteChild={(id) => deleteChild(id)}
      />
    </div>
  );
};
