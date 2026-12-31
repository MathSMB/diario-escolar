import React, { useState } from 'react';
import { Backpack, Bell, BellRing, BookOpen, CalendarClock, Pill, Plus, Trash2 } from 'lucide-react';
import { useFamily } from '../../context/FamilyContext';
import { useReminders } from '../../context/ReminderContext';
import { sendTestNotice } from '../../services/notifications';
import { Reminder, ReminderKind } from '../../services/reminders';

const DAYS = [
  { short: 'D', name: 'Domingo' },
  { short: 'S', name: 'Segunda' },
  { short: 'T', name: 'Terça' },
  { short: 'Q', name: 'Quarta' },
  { short: 'Q', name: 'Quinta' },
  { short: 'S', name: 'Sexta' },
  { short: 'S', name: 'Sábado' },
];

const KINDS: Record<ReminderKind, { label: string; hint: string; icon: React.ElementType }> = {
  study: { label: 'Hora da atividade', hint: 'Mostra as provas e trabalhos que estão chegando', icon: BookOpen },
  exam: { label: 'Prova ou trabalho chegando', hint: 'Segue as datas cadastradas na Escola', icon: CalendarClock },
  backpack: { label: 'Mochila de amanhã', hint: 'Lista o material das aulas do dia seguinte', icon: Backpack },
  medicine: { label: 'Hora do remédio', hint: 'Segue os remédios com lembrete ativo na Saúde', icon: Pill },
  custom: { label: 'Meu aviso', hint: 'Você escolhe o texto', icon: Bell },
};

const fieldClass =
  'px-3 py-2 rounded-xl bg-canvas-sand border border-border-linen text-sm text-ink focus:outline-none focus:border-warm-terracotta';

const ReminderCard: React.FC<{ reminder: Reminder }> = ({ reminder }) => {
  const { children } = useFamily();
  const { saveReminder, deleteReminder } = useReminders();
  const kind = KINDS[reminder.kind];
  const Icon = kind.icon;
  const name = reminder.kind === 'custom' ? reminder.title || kind.label : kind.label;
  const hasDays = reminder.kind !== 'exam' && reminder.kind !== 'medicine';
  const update = (changes: Partial<Reminder>) => saveReminder({ ...reminder, ...changes });

  return (
    <div className="p-4 rounded-2xl border bg-surface border-border-linen shadow-warm-sm space-y-3">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-canvas-sand border border-border-linen shrink-0">
          <Icon className="w-4 h-4 text-warm-terracotta" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-serif text-sm font-bold text-ink">{kind.label}</h4>
          <p className="text-[11px] text-ink-muted">{kind.hint}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={reminder.enabled}
          aria-label={`Ligar ou desligar: ${name}`}
          onClick={() => update({ enabled: !reminder.enabled })}
          className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
            reminder.enabled ? 'bg-calm-sage' : 'bg-border-linen'
          }`}
        >
          <span
            className={`block w-5 h-5 rounded-full bg-surface shadow-sm transition-transform ${
              reminder.enabled ? 'translate-x-5' : ''
            }`}
          />
        </button>
      </div>

      {reminder.enabled && (
        <>
          {reminder.kind === 'custom' && (
            <input
              type="text"
              aria-label="Texto do aviso"
              placeholder="Ex: Ler 15 minutos em voz alta"
              value={reminder.title ?? ''}
              onChange={(e) => update({ title: e.target.value })}
              className={`${fieldClass} w-full`}
            />
          )}

          <div className="flex flex-wrap items-center gap-2">
            {reminder.kind === 'medicine' ? (
              <select
                aria-label="Quando avisar do remédio"
                value={reminder.minutesBefore ?? 0}
                onChange={(e) => update({ minutesBefore: Number(e.target.value) })}
                className={fieldClass}
              >
                <option value={0}>Na hora da dose</option>
                <option value={10}>10 min antes</option>
                <option value={30}>30 min antes</option>
              </select>
            ) : (
              <input
                type="time"
                aria-label={`Horário: ${name}`}
                value={reminder.time}
                onChange={(e) => e.target.value && update({ time: e.target.value })}
                className={fieldClass}
              />
            )}
            {reminder.kind === 'exam' && (
              <select
                aria-label="Quando avisar"
                value={reminder.daysBefore ?? 1}
                onChange={(e) => update({ daysBefore: Number(e.target.value) })}
                className={fieldClass}
              >
                <option value={0}>No dia</option>
                <option value={1}>1 dia antes</option>
                <option value={2}>2 dias antes</option>
                <option value={3}>3 dias antes</option>
                <option value={7}>1 semana antes</option>
              </select>
            )}
            <select
              aria-label={`Para quem: ${name}`}
              value={reminder.childId}
              onChange={(e) => update({ childId: e.target.value })}
              className={fieldClass}
            >
              <option value="all">Todos os filhos</option>
              {children.map((child) => (
                <option key={child.id} value={child.id}>
                  {child.name}
                </option>
              ))}
            </select>
          </div>

          {hasDays && (
            <div className="flex gap-1.5" role="group" aria-label={`Dias: ${name}`}>
              {DAYS.map((day, index) => {
                const selected = reminder.days.includes(index);
                return (
                  <button
                    key={day.name}
                    type="button"
                    aria-label={day.name}
                    aria-pressed={selected}
                    onClick={() =>
                      update({
                        days: selected
                          ? reminder.days.filter((d) => d !== index)
                          : [...reminder.days, index],
                      })
                    }
                    className={`w-9 h-9 rounded-xl text-xs font-semibold border transition-all ${
                      selected
                        ? 'bg-warm-peach text-warm-terracotta-dark border-warm-peach'
                        : 'bg-canvas-sand text-ink-muted border-border-linen'
                    }`}
                  >
                    {day.short}
                  </button>
                );
              })}
            </div>
          )}

          {hasDays && reminder.days.length === 0 && (
            <p className="text-[11px] text-warm-terracotta-dark">Escolha pelo menos um dia.</p>
          )}
        </>
      )}

      {reminder.kind === 'custom' && (
        <button
          type="button"
          onClick={() => deleteReminder(reminder.id)}
          className="flex items-center gap-1.5 text-xs text-ink-light hover:text-red-600 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Excluir aviso</span>
        </button>
      )}
    </div>
  );
};

export const ReminderSettings: React.FC = () => {
  const {
    reminders,
    upcoming,
    permission,
    exact,
    syncFailed,
    saveReminder,
    allowNotifications,
    allowExact,
  } = useReminders();
  const [testMessage, setTestMessage] = useState('');

  const handleTest = async () => {
    try {
      await sendTestNotice();
      setTestMessage('Pronto. O aviso chega em alguns segundos.');
    } catch {
      setTestMessage('Não consegui enviar o aviso de teste.');
    }
  };

  return (
    <div className="space-y-3">
      {permission === 'unavailable' && (
        <p className="p-3 rounded-2xl bg-canvas-sand border border-border-linen text-xs text-ink-muted">
          Os avisos tocam só no aplicativo instalado no celular. O que você configurar aqui vale
          para este navegador.
        </p>
      )}
      {permission === 'prompt' && (
        <button
          type="button"
          onClick={allowNotifications}
          className="w-full py-3 px-3 rounded-xl bg-warm-terracotta hover:bg-warm-terracotta-dark text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-warm-sm"
        >
          <BellRing className="w-4 h-4" />
          <span>Ativar avisos neste celular</span>
        </button>
      )}
      {permission === 'denied' && (
        <p role="alert" className="p-3 rounded-2xl bg-warm-peach-light border border-warm-peach text-xs text-warm-terracotta-dark">
          Os avisos estão bloqueados. Libere em Configurações do Android › Aplicativos › Refúgio
          Familiar › Notificações.
        </p>
      )}
      {permission === 'granted' && !exact && (
        <div className="p-3 rounded-2xl bg-canvas-sand border border-border-linen text-xs text-ink-muted">
          <p>Os avisos podem atrasar alguns minutos. Para remédio, libere o horário exato.</p>
          <button
            type="button"
            onClick={allowExact}
            className="mt-1 text-warm-terracotta font-semibold hover:underline"
          >
            Permitir horário exato
          </button>
        </div>
      )}
      {syncFailed && (
        <p role="alert" className="text-xs text-red-600">
          Não consegui agendar os avisos. Feche e abra o aplicativo para tentar de novo.
        </p>
      )}

      {reminders.map((reminder) => (
        <ReminderCard key={reminder.id} reminder={reminder} />
      ))}

      <button
        type="button"
        onClick={() =>
          saveReminder({
            id: `custom-${Date.now()}`,
            kind: 'custom',
            enabled: true,
            time: '09:00',
            days: [1, 2, 3, 4, 5],
            childId: 'all',
            title: '',
          })
        }
        className="w-full flex items-center justify-center gap-1.5 px-3 py-3 rounded-2xl border border-dashed border-warm-peach text-warm-terracotta-dark bg-warm-peach/20 hover:bg-warm-peach/50 transition-all text-xs font-semibold"
      >
        <Plus className="w-4 h-4 text-warm-terracotta" />
        <span>Criar outro aviso</span>
      </button>

      <div className="pt-2">
        <h4 className="font-serif text-sm font-bold text-ink mb-2">Próximos avisos</h4>
        {upcoming.length === 0 ? (
          <p className="text-xs text-ink-muted">Nenhum aviso programado.</p>
        ) : (
          <ul className="space-y-2">
            {upcoming.slice(0, 4).map((notice, index) => (
              <li key={index} className="p-3 rounded-xl bg-canvas-sand/60 border border-border-linen">
                <span className="text-[11px] text-warm-terracotta font-medium">
                  {notice.at.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })}{' '}
                  às {notice.at.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </span>
                <p className="text-xs font-semibold text-ink">{notice.title}</p>
                <p className="text-[11px] text-ink-muted whitespace-pre-line line-clamp-3">{notice.body}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {permission === 'granted' && (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleTest}
            className="px-4 py-2 bg-surface border border-border-linen hover:bg-canvas-sand rounded-xl text-xs font-medium text-ink"
          >
            Enviar aviso de teste
          </button>
          {testMessage && <span role="status" className="text-xs text-ink-muted">{testMessage}</span>}
        </div>
      )}
    </div>
  );
};
