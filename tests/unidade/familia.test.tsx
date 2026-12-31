import { act, renderHook, waitFor } from '@testing-library/react';
import React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from '../../src/context/AuthContext';
import { FamilyProvider, useFamily } from '../../src/context/FamilyContext';
import { ReminderProvider, useReminders } from '../../src/context/ReminderContext';
import { pickFamilyData, readBackup, restoreBackup, toBackupText } from '../../src/services/backup';
import { getAuditLogs, recordAuditLog } from '../../src/services/adminService';
import type { Notice } from '../../src/services/reminders';

const phone = vi.hoisted(() => ({ permission: 'prompt', scheduled: [] as unknown[][], fail: false }));
vi.mock('../../src/services/notifications', () => ({
  canNotify: true,
  getPermission: async () => phone.permission,
  requestPermission: async () => (phone.permission = 'granted'),
  canBeExact: async () => false,
  requestExact: async () => true,
  syncNotices: async (notices: Notice[]) => {
    if (phone.fail) throw new Error('falhou');
    phone.scheduled.push(notices);
  },
}));

const child = {
  name: ' ana', birthDate: '2019-01-01', age: '7 anos', schoolName: '', grade: '', avatarColor: '', accentColor: '',
  initials: '', themeBadge: '', bloodType: 'O +', allergies: [], pediatricianName: '', pediatricianPhone: '',
  pediatricianCrm: '', referenceHospital: '', referenceHospitalPhone: '', healthInsurance: '',
};
const family = (isDemo = false) =>
  renderHook(() => useFamily(), {
    wrapper: ({ children }: { children: React.ReactNode }) => <FamilyProvider isDemo={isDemo}>{children}</FamilyProvider>,
  }).result;

describe('dados da família', () => {
  it('conta real começa vazia, e a demonstração vem com os quatro filhos', () => {
    expect(family().current.children).toEqual([]);
    expect(family().current.selectedChildId).toBe('all');
    expect(family(true).current.children).toHaveLength(4);
  });

  it('filho novo ganha inicial, fica selecionado e recebe os registros', () => {
    const f = family();
    act(() => void f.current.addChild(child));
    const [ana] = f.current.children;
    expect(ana.initials).toBe('A');
    expect(f.current.activeChild).toEqual(ana);
    act(() => f.current.setSelectedChildId('all'));
    expect(f.current.targetChildId).toBe(ana.id);
    act(() => f.current.updateChild({ ...ana, name: 'Bia', initials: '' }));
    expect(f.current.children[0]).toMatchObject({ name: 'Bia', initials: 'B' });
    act(() => f.current.deleteChild(ana.id));
    expect(f.current.children).toEqual([]);
  });

  it('receita com cópia cria o documento ligado a ela', () => {
    const f = family();
    act(() => f.current.addPrescription({ childId: 'a', title: 'Otite', date: '01/01/2026', medicationsSummary: 'X', syncedToVault: true }));
    expect(f.current.documents[0]).toMatchObject({ childId: 'a', folderCategory: 'Saúde', name: 'Receita_Otite.jpg' });
    expect(f.current.prescriptions[0].linkedDocumentId).toBe(f.current.documents[0].id);
    act(() => f.current.addPrescription({ childId: 'a', title: 'Gripe', date: '', medicationsSummary: 'Y', syncedToVault: false }, false));
    expect(f.current.documents).toHaveLength(1);
    act(() => f.current.deletePrescription(f.current.prescriptions[0].id));
    expect(f.current.prescriptions.map((p) => p.title)).toEqual(['Otite']);
  });

  it('dose registrada diz qual remédio, de quem e por quem', () => {
    const f = family(true);
    act(() => f.current.logMedicationDose('med-4', 'Pai (Papai)'));
    expect(f.current.medicationLogs[0]).toMatchObject({
      childId: 'laura', caregiver: 'Pai (Papai)', medicationName: 'Desloratadina 5mg Comprimido (1 comprimido)',
    });
  });

  it('marcar e desmarcar volta ao que era', () => {
    const f = family(true);
    const before = {
      task: f.current.tasks[0].completed, vaccine: f.current.vaccines[0].status, event: f.current.socialEvents[0].confirmed,
      note: f.current.notes[0].isPinned, reminder: f.current.medications[0].reminderActive, item: f.current.schedules[0].materials[0].checked,
    };
    const toggle = () =>
      act(() => {
        f.current.toggleTask(f.current.tasks[0].id);
        f.current.toggleVaccine(f.current.vaccines[0].id);
        f.current.toggleSocialEvent(f.current.socialEvents[0].id);
        f.current.togglePinNote(f.current.notes[0].id);
        f.current.toggleMedicationReminder(f.current.medications[0].id);
        f.current.toggleScheduleMaterial(f.current.schedules[0].id, f.current.schedules[0].materials[0].id);
      });
    const now = () => ({
      task: f.current.tasks[0].completed, vaccine: f.current.vaccines[0].status, event: f.current.socialEvents[0].confirmed,
      note: f.current.notes[0].isPinned, reminder: f.current.medications[0].reminderActive, item: f.current.schedules[0].materials[0].checked,
    });
    toggle();
    expect(now()).toEqual({
      task: !before.task, vaccine: 'Pendente', event: !before.event, note: !before.note, reminder: !before.reminder, item: !before.item,
    });
    toggle();
    expect(now()).toEqual(before);
  });

  it('aula pode ser criada, mudada e apagada', () => {
    const f = family();
    act(() => f.current.addScheduleItem({ childId: 'a', dayOfWeek: 'Segunda', subject: 'Artes', startTime: '08:00', endTime: '09:00', duration: '', teacher: '', room: '', colorTag: '', materials: [] }));
    act(() => f.current.updateScheduleItem({ ...f.current.schedules[0], subject: 'Música' }));
    expect(f.current.schedules.map((s) => s.subject)).toEqual(['Música']);
    act(() => f.current.deleteScheduleItem(f.current.schedules[0].id));
    expect(f.current.schedules).toEqual([]);
  });
});

describe('backup completo', () => {
  it('tudo o que a família tem volta igual em outro aparelho', () => {
    const original = pickFamilyData(family(true).current);
    expect(Object.values(original).every((list) => list.length > 0)).toBe(true);
    localStorage.clear();
    const other = family();
    restoreBackup(readBackup(toBackupText(original)), other.current.storagePrefix);
    expect(pickFamilyData(family().current)).toEqual(original);
  });
});

describe('avisos configurados', () => {
  beforeEach(() => Object.assign(phone, { permission: 'prompt', scheduled: [], fail: false }));

  const open = async () => {
    const view = renderHook(() => ({ auth: useAuth(), family: useFamily(), reminders: useReminders() }), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>
          <FamilyProvider isDemo={false}>
            <ReminderProvider>{children}</ReminderProvider>
          </FamilyProvider>
        </AuthProvider>
      ),
    });
    await waitFor(() => expect(view.result.current.reminders.permission).toBe(phone.permission));
    return view.result;
  };

  it('só agenda depois da permissão, e limpa o celular quando a pessoa sai', async () => {
    const app = await open();
    act(() => void app.current.family.addChild(child));
    act(() => app.current.auth.loginAsGuest());
    await new Promise((resolve) => setTimeout(resolve, 700));
    expect(phone.scheduled).toEqual([]);
    await act(async () => app.current.reminders.allowNotifications());
    await waitFor(() => expect(phone.scheduled.at(-1)?.length).toBeGreaterThan(20), { timeout: 2000 });
    act(() => app.current.auth.logout());
    await waitFor(() => expect(phone.scheduled.at(-1)).toEqual([]), { timeout: 2000 });
  });

  it('mudança é salva, e aviso novo do aplicativo entra para quem já tinha os seus', async () => {
    localStorage.setItem('refugio_familia_reminders', JSON.stringify([{ id: 'study', kind: 'study', enabled: false, time: '10:00', days: [1], childId: 'all' }]));
    const app = await open();
    expect(app.current.reminders.reminders.map((r) => r.id)).toEqual(['study', 'exam', 'backpack', 'medicine']);
    expect(app.current.reminders.reminders[0]).toMatchObject({ enabled: false, time: '10:00' });
    act(() => app.current.reminders.saveReminder({ id: 'meu', kind: 'custom', enabled: true, time: '08:00', days: [1], childId: 'all', title: 'Ler' }));
    expect(app.current.reminders.upcoming[0].title).toBe('Ler');
    expect(localStorage.getItem('refugio_familia_reminders')).toContain('"Ler"');
    act(() => app.current.reminders.deleteReminder('meu'));
    expect(app.current.reminders.upcoming).toEqual([]);
  });

  it('se o celular recusar, a tela fica sabendo', async () => {
    Object.assign(phone, { permission: 'granted', fail: true });
    const app = await open();
    await waitFor(() => expect(app.current.reminders.syncFailed).toBe(true), { timeout: 2000 });
  });
});

describe('registro de auditoria', () => {
  it('conta real não vê registros de exemplo, e guarda só os 100 últimos', () => {
    expect(getAuditLogs()).toEqual([]);
    expect(getAuditLogs(true).length).toBeGreaterThan(0);
    for (let i = 0; i < 105; i++) {
      recordAuditLog({ actorName: 'A', actorEmail: 'a', action: `ação ${i}`, targetModule: 'Admin', status: 'Sucesso', details: '' });
    }
    expect(getAuditLogs()).toHaveLength(100);
    expect(getAuditLogs()[0].action).toBe('ação 104');
  });
});
