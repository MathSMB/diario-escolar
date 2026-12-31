import { act, renderHook } from '@testing-library/react';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { FamilyProvider, useFamily } from '../../src/context/FamilyContext';
import { readBackup } from '../../src/services/backup';
import { mapLink } from '../../src/utils/links';

const open = (isDemo = false) =>
  renderHook(() => useFamily(), {
    wrapper: ({ children }: { children: React.ReactNode }) => <FamilyProvider isDemo={isDemo}>{children}</FamilyProvider>,
  });
const child = {
  name: 'Ana', birthDate: '2019-01-01', age: '7 anos', schoolName: '', grade: '', avatarColor: '', accentColor: '',
  initials: '', themeBadge: '', bloodType: 'O +', allergies: [], pediatricianName: '', pediatricianPhone: '',
  pediatricianCrm: '', referenceHospital: '', referenceHospitalPhone: '', healthInsurance: '',
};

describe('dados da família', () => {
  it('apagar filhos não traz os de exemplo de volta ao reabrir', () => {
    const first = open(true);
    act(() => first.result.current.children.slice(1).forEach((c) => first.result.current.deleteChild(c.id)));
    first.unmount();
    expect(open(true).result.current.children.map((c) => c.name)).toEqual(['Helena']);
  });

  it('provas, vacinas, consultas, atividades e desenhos continuam salvos ao reabrir', () => {
    const first = open();
    act(() => {
      first.result.current.addAssessment({ childId: 'a', subject: 'História', title: 'Prova', type: 'Prova', date: '19/09/2026', weight: 1, status: 'Agendado' });
      first.result.current.addAppointment({ childId: 'a', specialty: 'Pediatria', doctorName: 'Dra.', clinic: '', date: '1/1/2026', time: '', diagnosis: 'ok', prescriptions: [] });
      first.result.current.addArtwork({ childId: 'a', title: 'Sol', date: '', technique: '', description: '' });
    });
    first.unmount();
    const again = open().result.current;
    expect(again.assessments[0].subject).toBe('História');
    expect(again.appointments[0].specialty).toBe('Pediatria');
    expect(again.artworks[0].title).toBe('Sol');
  });

  it('arquivo de dados corrompido é guardado, e não apagado', () => {
    localStorage.setItem('refugio_familia_children', '[{"id":"a","name":"An');
    open();
    expect(localStorage.getItem('refugio_familia_children_corrompido')).toBe('[{"id":"a","name":"An');
  });

  it('aparelho sem espaço avisa em vez de derrubar o aplicativo', () => {
    const view = open();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('cheio', 'QuotaExceededError');
    });
    act(() => void view.result.current.addChild(child));
    expect(view.result.current.children).toHaveLength(1);
    expect(view.result.current.saveFailed).toBe(true);
  });
});

describe('dado que vem de fora', () => {
  it('link de rota perigoso, vindo de um backup, não vira link', () => {
    for (const url of ['javascript:alert(1)', ' JaVaScRiPt:alert(1)', 'data:text/html,x', 'file:///etc/passwd']) {
      expect(mapLink(url, 'Rua A, 10')).toBe('https://maps.google.com/?q=Rua%20A%2C%2010');
    }
    expect(mapLink('https://maps.app.goo.gl/x', 'Rua A')).toBe('https://maps.app.goo.gl/x');
    expect(mapLink(undefined, 'Rua & B')).toBe('https://maps.google.com/?q=Rua%20%26%20B');
  });

  it('backup com registro malformado é recusado inteiro', () => {
    const file = (data: unknown) => JSON.stringify({ app: 'Refúgio Familiar', data });
    expect(() => readBackup(file({ children: [null] }))).toThrow('inválido');
    expect(() => readBackup(file({ children: [{ name: 'sem id' }] }))).toThrow('inválido');
    expect(() => readBackup(file({ children: [], tasks: ['texto'] }))).toThrow('inválido');
  });
});
