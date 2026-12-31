import { Capacitor } from '@capacitor/core';
import { FullFamilyData } from './exportService';
import { announceBackup } from './notifications';
import { keepInDocuments } from '../utils/saveFile';
import { todayIso } from '../utils/date';

const LAST_BACKUP_KEY = 'refugio_familiar_ultimo_backup';
const FOLDER = 'Refugio Familiar';
const WEEK = 7 * 24 * 3_600_000;
const KEEP = 4;

/** Nome de cada lista no arquivo de backup e onde ela fica guardada no aparelho. */
export const STORAGE_KEYS: Record<keyof FullFamilyData, string> = {
  children: 'children',
  schedules: 'schedules',
  assessments: 'assessments',
  meetings: 'meetings',
  circulars: 'circulars',
  activities: 'activities',
  socialEvents: 'social_events',
  medications: 'medications',
  prescriptions: 'prescriptions',
  medicationLogs: 'medication_logs',
  vaccines: 'vaccines',
  appointments: 'appointments',
  growthRecords: 'growth_records',
  notes: 'notes',
  tasks: 'tasks',
  memories: 'memories',
  milestones: 'milestones',
  artworks: 'artworks',
  documents: 'documents',
};

/** Separa só as listas da família do restante do contexto. */
export const pickFamilyData = (family: FullFamilyData): FullFamilyData =>
  Object.fromEntries(
    (Object.keys(STORAGE_KEYS) as (keyof FullFamilyData)[]).map((key) => [key, family[key]])
  ) as unknown as FullFamilyData;

export const toBackupText = (data: FullFamilyData): string =>
  JSON.stringify({ app: 'Refúgio Familiar', version: '1.0.0', exportedAt: new Date().toISOString(), data });

/** Lê um arquivo de backup. Lança erro se não for um, para nunca apagar dados por engano. */
export const readBackup = (text: string): Partial<FullFamilyData> => {
  const parsed = JSON.parse(text);
  const data = parsed?.data;
  if (parsed?.app !== 'Refúgio Familiar' || !Array.isArray(data?.children)) {
    throw new Error('Arquivo de backup inválido');
  }
  const known = Object.keys(STORAGE_KEYS) as (keyof FullFamilyData)[];
  const isRecord = (item: unknown) =>
    typeof item === 'object' && item !== null && typeof (item as { id?: unknown }).id === 'string';
  if (known.some((key) => key in data && !(Array.isArray(data[key]) && data[key].every(isRecord)))) {
    throw new Error('Arquivo de backup inválido');
  }
  return data;
};

/** Troca os dados do aparelho pelos do backup. Se faltar espaço, volta tudo como estava. */
export const restoreBackup = (data: Partial<FullFamilyData>, prefix: string) => {
  const entries = (Object.keys(STORAGE_KEYS) as (keyof FullFamilyData)[]).map((key) => ({
    storageKey: prefix + STORAGE_KEYS[key],
    value: JSON.stringify(data[key] ?? []),
  }));
  const before = entries.map(({ storageKey }) => [storageKey, localStorage.getItem(storageKey)] as const);
  try {
    entries.forEach(({ storageKey, value }) => localStorage.setItem(storageKey, value));
  } catch (error) {
    before.forEach(([storageKey]) => localStorage.removeItem(storageKey));
    before.forEach(([storageKey, value]) => value !== null && localStorage.setItem(storageKey, value));
    throw error;
  }
};

export const getLastBackup = (): Date | null => {
  const saved = localStorage.getItem(LAST_BACKUP_KEY);
  return saved ? new Date(saved) : null;
};

/** No aplicativo, guarda uma cópia por semana na pasta Documentos do celular. */
export const runWeeklyBackup = async (data: FullFamilyData): Promise<void> => {
  if (!Capacitor.isNativePlatform() || data.children.length === 0) return;
  const last = getLastBackup();
  if (last && Date.now() - last.getTime() < WEEK) return;
  await keepInDocuments(FOLDER, `backup-${todayIso()}.json`, toBackupText(data), KEEP);
  localStorage.setItem(LAST_BACKUP_KEY, new Date().toISOString());
  await announceBackup();
};
