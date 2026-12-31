import { describe, expect, it, vi } from 'vitest';
import * as XLSX from 'xlsx';
import { INITIAL_CHILDREN, INITIAL_PRESCRIPTIONS } from '../../src/services/mockData';
import * as mock from '../../src/services/mockData';
import { prescriptionText, sosText } from '../../src/utils/healthText';

const saved = vi.hoisted(() => [] as { blob: Blob; name: string }[]);
vi.mock('../../src/utils/saveFile', () => ({
  saveFile: async (blob: Blob, name: string) => void saved.push({ blob, name }),
}));

const data = {
  children: mock.INITIAL_CHILDREN, schedules: mock.INITIAL_SCHEDULE, assessments: mock.INITIAL_ASSESSMENTS,
  meetings: mock.INITIAL_MEETINGS, circulars: mock.INITIAL_CIRCULARS, activities: mock.INITIAL_ACTIVITIES,
  socialEvents: mock.INITIAL_SOCIAL_EVENTS, medications: mock.INITIAL_MEDICATIONS, prescriptions: mock.INITIAL_PRESCRIPTIONS,
  medicationLogs: mock.INITIAL_MED_LOGS, vaccines: mock.INITIAL_VACCINES, appointments: mock.INITIAL_APPOINTMENTS,
  growthRecords: mock.INITIAL_GROWTH, notes: mock.INITIAL_NOTES, tasks: mock.INITIAL_TASKS, memories: mock.INITIAL_MEMORIES,
  milestones: mock.INITIAL_MILESTONES, artworks: mock.INITIAL_ARTWORKS, documents: mock.INITIAL_DOCUMENTS,
};

describe('planilha', () => {
  it.each(['ods', 'xlsx'] as const)('%s abre com todas as abas e os remédios certos', async (format) => {
    const { exportToOpenSpreadsheet } = await import('../../src/services/exportService');
    saved.length = 0;
    await exportToOpenSpreadsheet(data, format);
    expect(saved[0].name).toMatch(new RegExp(`^Refugio_Familiar_Dados_Completos_\\d{4}-\\d{2}-\\d{2}\\.${format}$`));
    const book = XLSX.read(await saved[0].blob.arrayBuffer());
    expect(book.SheetNames).toHaveLength(16);
    const sheet = book.SheetNames.find((name) => /Medicamento|Remédio/i.test(name)) as string;
    const rows = XLSX.utils.sheet_to_json<Record<string, string>>(book.Sheets[sheet]);
    expect(rows).toHaveLength(mock.INITIAL_MEDICATIONS.length);
    expect(JSON.stringify(rows[0])).toContain('Amoxicilina + Clavulanato 250mg/5ml');
  });
});

describe('textos para mandar a alguém', () => {
  it('ficha SOS leva o que salva a vida', () => {
    const text = sosText(INITIAL_CHILDREN[0], '22.8 kg').split('\n');
    expect(text[0]).toBe('FICHA DE EMERGÊNCIA: Helena');
    expect(text).toContain('Tipo sanguíneo: A +');
    expect(text).toContain('Peso: 22.8 kg');
    expect(text.find((l) => l.startsWith('Alergias'))).toContain('Penicilina');
    expect(text.find((l) => l.startsWith('Pediatra'))).toMatch(/Beatriz Albuquerque .*\d{4}/);
  });

  it('SOS-01: dado que falta aparece como não informado, nunca inventado', () => {
    const child = { ...INITIAL_CHILDREN[0], bloodType: '', allergies: [], pediatricianName: '', pediatricianPhone: '', healthInsurance: '' };
    const text = sosText(child).split('\n');
    expect(text).toContain('Tipo sanguíneo: Não informado');
    expect(text).toContain('Alergias: Nenhuma informada');
    expect(text.some((l) => /^(Peso|Pediatra|Convênio)/.test(l))).toBe(false);
  });

  it('receita leva remédio, data e orientação', () => {
    expect(prescriptionText(INITIAL_PRESCRIPTIONS[0], 'Helena').split('\n')).toEqual([
      'Receita Amoxicilina & Antialérgicos - Amigdalite',
      'Criança: Helena',
      'Data: 16/09/2026',
      'Médico(a): Dra. Beatriz Albuquerque CRM 142.890-SP',
      'Remédios: Amoxicilina 250mg (8/8h por 7 dias) + Dipirona 18 gotas se dor',
      'Orientações: Completar o ciclo de 7 dias rigorosamente mesmo após cessar febre.',
    ]);
  });
});
