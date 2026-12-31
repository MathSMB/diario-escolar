import { describe, expect, it } from 'vitest';
import { INITIAL_ASSESSMENTS, INITIAL_CHILDREN, INITIAL_MEDICATIONS, INITIAL_SCHEDULE } from '../../src/services/mockData';
import { buildNotices, DEFAULT_REMINDERS, Reminder, ReminderKind } from '../../src/services/reminders';

const data = {
  children: INITIAL_CHILDREN,
  schedules: INITIAL_SCHEDULE,
  assessments: INITIAL_ASSESSMENTS,
  medications: INITIAL_MEDICATIONS,
};
const WEDNESDAY = new Date(2026, 8, 16, 10, 0);
const at = (date: Date) =>
  date.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const only = (kind: ReminderKind, changes: Partial<Reminder> = {}): Reminder[] =>
  DEFAULT_REMINDERS.filter((r) => r.kind === kind).map((r) => ({ ...r, enabled: true, ...changes }));

describe('avisos que vêm ligados (AVI-01, AVI-02)', () => {
  it('só a atividade das 9h, de segunda a sexta, e o remédio', () => {
    expect(DEFAULT_REMINDERS.filter((r) => r.enabled).map((r) => r.kind)).toEqual(['study', 'medicine']);
    expect(DEFAULT_REMINDERS[0]).toMatchObject({ time: '09:00', days: [1, 2, 3, 4, 5] });
  });
});

describe('hora da atividade', () => {
  it('segue os dias escolhidos e não agenda horário que já passou', () => {
    const notices = buildNotices(only('study'), data, WEDNESDAY);
    expect(at(notices[0].at)).toBe('17/09, 09:00');
    expect(new Set(notices.map((n) => n.at.getDay()))).toEqual(new Set([1, 2, 3, 4, 5]));
    expect(notices[0]).toMatchObject({ title: 'Hora da atividade', body: expect.stringMatching(/^Laura|^Separe/) });
  });

  it('cita a prova só nos 14 dias antes dela', () => {
    const cited = buildNotices(only('study', { childId: 'helena' }), data, WEDNESDAY).filter((n) => /Ciclo da Água/.test(n.body));
    expect(at(cited[0].at)).toBe('21/09, 09:00');
    expect(at(cited[cited.length - 1].at)).toBe('05/10, 09:00');
    expect(cited[0].title).toBe('Hora da atividade com Helena');
    expect(cited[0].body).toBe('Helena: Projeto do Ciclo da Água e Terrário (05/10)');
  });

  it('sem prova chegando, traz a mensagem geral', () => {
    const [first] = buildNotices(only('study'), { ...data, assessments: [] }, WEDNESDAY);
    expect(first.body).toBe('Separe um tempo para a atividade de hoje.');
  });

  it('mostra no máximo 3 provas, da mais próxima à mais distante', () => {
    const exams = ['24', '21', '23', '22'].map((day) => ({ ...INITIAL_ASSESSMENTS[1], id: day, title: `P${day}`, date: `${day}/09/2026` }));
    const [first] = buildNotices(only('study'), { ...data, assessments: exams }, WEDNESDAY);
    expect(first.body.split('\n')).toEqual(['Helena: P21 (21/09)', 'Helena: P22 (22/09)', 'Helena: P23 (23/09)']);
  });

  it('desligado ou sem dia escolhido não avisa', () => {
    expect(buildNotices(only('study', { enabled: false }), data, WEDNESDAY)).toEqual([]);
    expect(buildNotices(only('study', { days: [] }), data, WEDNESDAY)).toEqual([]);
  });
});

describe('prova chegando', () => {
  it('avisa na véspera, só do que está agendado', () => {
    expect(buildNotices(only('exam'), data, WEDNESDAY).map((n) => [at(n.at), n.title, n.body])).toEqual([
      ['01/10, 19:00', 'Trabalho de Laura é amanhã', 'Redação & Literatura: Ensaio Crítico: O Quinze e o Modernismo'],
      ['04/10, 19:00', 'Feira de Ciências de Helena é amanhã', 'Ciências & Natureza: Projeto do Ciclo da Água e Terrário'],
    ]);
  });

  it.each([
    [0, 'é hoje', 5],
    [1, 'é amanhã', 4],
    [3, 'é daqui a 3 dias', 2],
  ])('%i dias antes diz "%s"', (daysBefore, text, day) => {
    const [notice] = buildNotices(only('exam', { daysBefore, childId: 'helena' }), data, WEDNESDAY);
    expect(notice.title).toBe(`Feira de Ciências de Helena ${text}`);
    expect(notice.at.getDate()).toBe(day);
  });

  it('data que não dá para entender é ignorada', () => {
    const assessments = [{ ...INITIAL_ASSESSMENTS[1], date: 'semana que vem' }];
    expect(buildNotices(only('exam'), { ...data, assessments }, WEDNESDAY)).toEqual([]);
  });
});

describe('mochila de amanhã', () => {
  it('lista o material do dia seguinte e cala quando não há aula', () => {
    const notices = buildNotices(only('backpack', { childId: 'helena' }), data, WEDNESDAY);
    expect(at(notices[0].at)).toBe('16/09, 20:00');
    expect(notices[0].title).toBe('Mochila de amanhã');
    expect(notices[0].body).toBe(
      'Helena: Caderno de pauta quadriculada, Régua de 20cm e estojo de lápis, Livro de histórias infantis, Caderno de caligrafia'
    );
    expect(new Set(notices.map((n) => n.at.getDay()))).toEqual(new Set([3, 4]));
  });
});

describe('hora do remédio', () => {
  it('segue o intervalo da primeira à última dose do tratamento', () => {
    const doses = buildNotices(only('medicine', { childId: 'helena' }), data, WEDNESDAY);
    expect(doses.slice(0, 3).map((n) => at(n.at))).toEqual(['16/09, 16:00', '17/09, 00:00', '17/09, 08:00']);
    expect(at(doses[doses.length - 1].at)).toBe('23/09, 16:00');
    expect(doses).toHaveLength(22);
    expect(doses[0].title).toBe('Remédio de Helena às 16:00');
    expect(doses[0].body).toMatch(/^Amoxicilina \+ Clavulanato 250mg\/5ml: 5\.0 ml\n/);
  });

  it('avisa antes, mas diz a hora certa da dose', () => {
    const [first] = buildNotices(only('medicine', { childId: 'helena', minutesBefore: 30 }), data, WEDNESDAY);
    expect(at(first.at)).toBe('16/09, 15:30');
    expect(first.title).toBe('Remédio de Helena às 16:00');
  });

  it('remédio com lembrete desligado não avisa', () => {
    const medications = INITIAL_MEDICATIONS.map((m) => ({ ...m, reminderActive: false }));
    expect(buildNotices(only('medicine'), { ...data, medications }, WEDNESDAY)).toEqual([]);
  });
});

describe('geral', () => {
  it('filho excluído não gera aviso', () => {
    const none = { ...data, children: [] };
    expect(buildNotices([...only('exam'), ...only('backpack'), ...only('medicine')], none, WEDNESDAY)).toEqual([]);
    expect(buildNotices(only('study', { childId: 'helena' }), none, WEDNESDAY)).toEqual([]);
  });

  it('aviso próprio usa o texto da pessoa', () => {
    const mine: Reminder = { id: 'c', kind: 'custom', enabled: true, time: '07:05', days: [6], childId: 'mateo', title: 'Ler' };
    const [notice] = buildNotices([mine], data, WEDNESDAY);
    expect([at(notice.at), notice.title, notice.body]).toEqual(['19/09, 07:05', 'Ler', 'Mateo']);
    expect(buildNotices([{ ...mine, title: '', childId: 'all' }], data, WEDNESDAY)[0]).toMatchObject({
      title: 'Lembrete',
      body: 'Refúgio Familiar',
    });
  });

  it('vem em ordem, até 30 dias à frente e abaixo do limite do Android', () => {
    const everyDay = { days: [0, 1, 2, 3, 4, 5, 6] };
    const many = Array.from({ length: 20 }, (_, i) => ({ ...only('study', everyDay)[0], id: String(i) }));
    expect(buildNotices(many, data, WEDNESDAY)).toHaveLength(400);
    const month = buildNotices(only('study', everyDay), data, WEDNESDAY);
    expect(at(month[month.length - 1].at)).toBe('16/10, 09:00');
    const times = buildNotices([...only('medicine'), ...only('study')], data, WEDNESDAY).map((n) => n.at.getTime());
    expect(times).toEqual([...times].sort((a, b) => a - b));
  });
});
