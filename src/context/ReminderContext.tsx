import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { useFamily } from './FamilyContext';
import { buildNotices, DEFAULT_REMINDERS, Notice, Reminder } from '../services/reminders';
import {
  canBeExact,
  getPermission,
  PermissionStatus,
  requestExact,
  requestPermission,
  syncNotices,
} from '../services/notifications';

interface ReminderContextType {
  reminders: Reminder[];
  upcoming: Notice[];
  permission: PermissionStatus;
  /** false quando o Android só permite horário aproximado */
  exact: boolean;
  syncFailed: boolean;
  saveReminder: (reminder: Reminder) => void;
  deleteReminder: (id: string) => void;
  allowNotifications: () => Promise<void>;
  allowExact: () => Promise<void>;
}

const ReminderContext = createContext<ReminderContextType | undefined>(undefined);

const load = (storageKey: string): Reminder[] => {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return DEFAULT_REMINDERS;
    const saved: Reminder[] = JSON.parse(raw);
    // Tipos de aviso criados depois entram na lista de quem já tinha avisos salvos
    return [...saved, ...DEFAULT_REMINDERS.filter((d) => !saved.some((r) => r.id === d.id))];
  } catch {
    return DEFAULT_REMINDERS;
  }
};

export const ReminderProvider: React.FC<{ children: React.ReactNode }> = ({ children: content }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const { children, schedules, assessments, medications, storagePrefix } = useFamily();
  const storageKey = `${storagePrefix}reminders`;
  const [reminders, setReminders] = useState<Reminder[]>(() => load(storageKey));
  const [permission, setPermission] = useState<PermissionStatus>('unavailable');
  const [exact, setExact] = useState(true);
  const [syncFailed, setSyncFailed] = useState(false);
  const [resumedAt, setResumedAt] = useState(() => Date.now());

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(reminders));
  }, [reminders, storageKey]);

  // Ao voltar para o aplicativo, renova o prazo dos avisos e confere a permissão
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;
      setResumedAt(Date.now());
      getPermission().then(setPermission).catch(() => setPermission('denied'));
      canBeExact().then(setExact).catch(() => setExact(false));
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, []);

  const upcoming = useMemo(
    () => buildNotices(reminders, { children, schedules, assessments, medications }, new Date(resumedAt)),
    [reminders, children, schedules, assessments, medications, resumedAt]
  );

  useEffect(() => {
    if (isLoading || permission !== 'granted') return;
    const timer = setTimeout(() => {
      // Sem ninguém logado, o celular não deve mostrar dados das crianças
      syncNotices(isAuthenticated ? upcoming : [])
        .then(() => setSyncFailed(false))
        .catch(() => setSyncFailed(true));
    }, 500);
    return () => clearTimeout(timer);
  }, [upcoming, permission, exact, isAuthenticated, isLoading]);

  const saveReminder = useCallback((reminder: Reminder) => {
    setResumedAt(Date.now());
    setReminders((prev) =>
      prev.some((r) => r.id === reminder.id)
        ? prev.map((r) => (r.id === reminder.id ? reminder : r))
        : [...prev, reminder]
    );
  }, []);

  const deleteReminder = useCallback((id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const allowNotifications = useCallback(async () => {
    setPermission(await requestPermission());
  }, []);

  const allowExact = useCallback(async () => {
    setExact(await requestExact());
  }, []);

  return (
    <ReminderContext.Provider
      value={{
        reminders,
        upcoming,
        permission,
        exact,
        syncFailed,
        saveReminder,
        deleteReminder,
        allowNotifications,
        allowExact,
      }}
    >
      {content}
    </ReminderContext.Provider>
  );
};

export const useReminders = () => {
  const context = useContext(ReminderContext);
  if (!context) throw new Error('useReminders deve ser usado dentro de um ReminderProvider');
  return context;
};
