import React, { useEffect, useState } from 'react';
import { AuthProvider, isDemoUser, useAuth } from './context/AuthContext';
import { FamilyProvider, useFamily } from './context/FamilyContext';
import { ReminderProvider } from './context/ReminderContext';
import { PlannerHeader } from './components/layout/PlannerHeader';
import { PlannerNavbar } from './components/layout/PlannerNavbar';
import { BottomTabBar } from './components/layout/BottomTabBar';
import { AreaSubNav } from './components/layout/AreaSubNav';
import { ChildContextSelector } from './components/layout/ChildContextSelector';
import { TodayView } from './views/TodayView';
import { EducationView } from './views/EducationView';
import { ActivitiesView } from './views/ActivitiesView';
import { HealthView } from './views/HealthView';
import { ProductivityView } from './views/ProductivityView';
import { MemoriesView } from './views/MemoriesView';
import { DocumentsVaultView } from './views/DocumentsVaultView';
import { EmergencySOSModal } from './components/modules/EmergencySOSModal';
import { QuickMomentModal } from './components/modules/QuickMomentModal';
import { FirstChildCard } from './components/modules/FirstChildCard';
import { pickFamilyData, runWeeklyBackup } from './services/backup';
import { LandingReceptionView } from './components/landing/LandingReceptionView';
import { AuthPortal } from './components/auth/AuthPortal';
import { AdminDashboardModal } from './components/admin/AdminDashboardModal';
import { TabType } from './types';
import { Heart, ShieldCheck, BookOpen } from 'lucide-react';

const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading, loginAsGuest } = useAuth();
  const family = useFamily();
  const { selectedChildId, setSelectedChildId, activeChild, isDemo, saveFailed } = family;
  const needsFirstChild = family.children.length === 0;
  
  const [activeTab, setActiveTab] = useState<TabType>('today');
  const [isSOSOpen, setIsSOSOpen] = useState<boolean>(false);
  const [isMomentOpen, setIsMomentOpen] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'landing' | 'auth'>('landing');
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);

  // Cópia semanal dos dados reais, feita quando o aplicativo é aberto
  useEffect(() => {
    if (!isAuthenticated || isDemo) return;
    const timer = setTimeout(() => {
      runWeeklyBackup(pickFamilyData(family)).catch((error) => console.error('Backup semanal falhou:', error));
    }, 3000);
    return () => clearTimeout(timer);
  }, [isAuthenticated, isDemo, family]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-canvas flex flex-col items-center justify-center p-4">
        <div className="w-14 h-14 shrink-0 rounded-3xl bg-surface border border-border-peach flex items-center justify-center text-warm-terracotta shadow-warm-md animate-pulse mb-4">
          <BookOpen className="w-7 h-7" />
        </div>
        <p className="font-serif text-lg font-medium text-ink">Refúgio Familiar</p>
        <p className="font-sans text-xs text-ink-muted mt-1">Carregando ambiente acolhedor...</p>
      </div>
    );
  }

  // Se não estiver logado:
  if (!isAuthenticated) {
    return (
      <>
        {viewMode === 'landing' ? (
          <LandingReceptionView
            onOpenAuth={(mode) => {
              setAuthInitialMode(mode);
              setViewMode('auth');
            }}
            onEnterGuest={loginAsGuest}
            onOpenAdmin={() => setIsAdminOpen(true)}
          />
        ) : (
          <AuthPortal
            initialMode={authInitialMode}
            onBackToLanding={() => setViewMode('landing')}
            onOpenAdmin={() => setIsAdminOpen(true)}
          />
        )}

        {/* Global Admin Modal */}
        <AdminDashboardModal
          isOpen={isAdminOpen}
          onClose={() => setIsAdminOpen(false)}
        />
      </>
    );
  }

  // Usuário Autenticado: Exibe o Planner Completo
  const activeChildName = activeChild ? activeChild.name : 'Família Unificada';

  return (
    <div className="min-h-screen bg-canvas flex flex-col font-sans selection:bg-warm-peach selection:text-ink pb-20 md:pb-0 animate-in fade-in duration-300">
      {/* Top Planner Header with Profile, Admin and SOS */}
      <PlannerHeader
        onOpenSOS={() => setIsSOSOpen(true)}
        activeChildName={activeChildName}
      />

      {/* Desktop Navigation Bar (Sticky Top) */}
      <PlannerNavbar activeTab={activeTab} onSelectTab={setActiveTab} onRegisterMoment={() => !needsFirstChild && setIsMomentOpen(true)} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-5 sm:py-8 space-y-5 sm:space-y-7">
        
        {saveFailed && (
          <p role="alert" className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700">
            O aparelho está sem espaço e a última mudança não foi guardada. Faça um backup e apague fotos antigas.
          </p>
        )}

        {needsFirstChild ? (
          <FirstChildCard />
        ) : (
          <>
            {/* Child Context Selector (Unificado diretamente no Hero Card da Visão Hoje) */}
            {activeTab !== 'today' && (
              <section aria-label="Seletor de Perfil Infantil">
                <ChildContextSelector
                  selectedChildId={selectedChildId}
                  onSelectChild={(id) => setSelectedChildId(id)}
                />
              </section>
            )}

            {/* Telas da área atual (ex.: Consultar → Saúde, Memórias, Cofre) */}
            <AreaSubNav activeTab={activeTab} onSelectTab={setActiveTab} />

            {/* Dynamic Views Rendering */}
            <section className="transition-all duration-300">
              {activeTab === 'today' && (
                <TodayView
                  onRegisterMoment={() => !needsFirstChild && setIsMomentOpen(true)}
                  onNavigateTab={(tab) => setActiveTab(tab)}
                />
              )}
              {activeTab === 'education' && <EducationView />}
              {activeTab === 'activities' && <ActivitiesView />}
              {activeTab === 'health' && <HealthView />}
              {activeTab === 'productivity' && <ProductivityView />}
              {activeTab === 'memories' && <MemoriesView />}
              {activeTab === 'documents' && <DocumentsVaultView />}
            </section>
          </>
        )}
      </main>

      {/* Mobile Ergonomic Bottom Tab Bar (Thumb Zone) */}
      <BottomTabBar activeTab={activeTab} onSelectTab={setActiveTab} onRegisterMoment={() => !needsFirstChild && setIsMomentOpen(true)} />

      {/* Universal Emergency SOS Modal (1-Click) */}
      <EmergencySOSModal
        isOpen={isSOSOpen}
        onClose={() => setIsSOSOpen(false)}
        childName={activeChildName}
      />

      {/* Registro rápido de momento, disponível em qualquer tela */}
      <QuickMomentModal isOpen={isMomentOpen} onClose={() => setIsMomentOpen(false)} />

      {/* Planner Footer */}
      <footer className="w-full bg-surface-subtle border-t border-border-linen py-8 mt-12 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
          <div className="flex items-center gap-2 font-serif italic text-center sm:text-left">
            <Heart className="w-4 h-4 text-warm-terracotta fill-warm-peach" />
            <span>Refúgio Familiar — Acompanhamento com afeto, clareza e acolhimento.</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 whitespace-nowrap">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-calm-sage" />
              Privacidade & Criptografia
            </span>
            <span className="hidden lg:inline">•</span>
            <span className="font-serif">Design System Matte &amp; Orgânico</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

/** Cada conta abre a família certa: a de exemplo na demonstração, a real nas demais. */
const FamilyScope: React.FC = () => {
  const { user } = useAuth();
  const isDemo = isDemoUser(user);
  return (
    <FamilyProvider key={isDemo ? 'demo' : 'familia'} isDemo={isDemo}>
      <ReminderProvider>
        <AppContent />
      </ReminderProvider>
    </FamilyProvider>
  );
};

export const App: React.FC = () => (
  <AuthProvider>
    <FamilyScope />
  </AuthProvider>
);
