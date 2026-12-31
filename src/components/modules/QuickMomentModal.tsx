import React, { useEffect, useState } from 'react';
import { Camera, Image as ImageIcon, X } from 'lucide-react';
import { useFamily } from '../../context/FamilyContext';
import { MemoryMoment } from '../../types';
import { fitsInStorage, shrinkPhoto } from '../../utils/photo';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

type Category = MemoryMoment['category'];
const CATEGORIES: Category[] = ['Escola', 'Conquistas', 'Artes', 'Família', 'Férias'];

const chipClass = (selected: boolean) =>
  `px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
    selected
      ? 'bg-warm-peach-light text-warm-terracotta-dark border-warm-peach font-semibold'
      : 'bg-canvas-sand text-ink-muted border-border-linen hover:text-ink'
  }`;

export const QuickMomentModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const { children, selectedChildId, addMemory } = useFamily();
  const [childId, setChildId] = useState('');
  const [category, setCategory] = useState<Category>('Escola');
  const [title, setTitle] = useState('');
  const [narrative, setNarrative] = useState('');
  const [photo, setPhoto] = useState<string | undefined>();
  const [error, setError] = useState('');

  // Cada abertura começa em branco, já com o filho que está em uso
  useEffect(() => {
    if (!isOpen) return;
    setChildId(selectedChildId === 'all' ? children[0]?.id ?? '' : selectedChildId);
    setCategory('Escola');
    setTitle('');
    setNarrative('');
    setPhoto(undefined);
    setError('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setPhoto(await shrinkPhoto(file));
      setError('');
    } catch {
      setError('Não consegui abrir essa foto. Tente outra.');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !childId) return;
    if (photo && !fitsInStorage(photo)) {
      setError('Sem espaço para a foto neste aparelho. Remova a foto para salvar só o texto.');
      return;
    }
    addMemory({
      childId,
      title: title.trim(),
      date: new Date().toLocaleDateString('pt-BR'),
      narrative: narrative.trim(),
      category,
      imageUrl: photo,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-ink/30 backdrop-blur-sm">
      <form
        onSubmit={handleSave}
        role="dialog"
        aria-modal="true"
        aria-label="Registrar momento"
        className="w-full max-w-md max-h-[92vh] overflow-y-auto bg-surface border border-border-linen rounded-t-3xl sm:rounded-3xl p-6 shadow-warm-hover space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-xl font-semibold text-ink">Registrar momento</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-8 h-8 shrink-0 rounded-full bg-canvas-sand flex items-center justify-center text-ink-muted hover:text-ink"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {photo ? (
          <div className="relative">
            <img src={photo} alt="Foto do momento" className="w-full h-44 object-cover rounded-2xl border border-border-linen" />
            <button
              type="button"
              onClick={() => {
                setPhoto(undefined);
                setError('');
              }}
              className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-surface/90 text-xs font-semibold text-ink"
            >
              Remover foto
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Tirar foto', icon: Camera, camera: true },
              { label: 'Escolher foto', icon: ImageIcon, camera: false },
            ].map(({ label, icon: Icon, camera }) => (
              <label
                key={label}
                className="flex flex-col items-center justify-center gap-2 h-24 rounded-2xl border border-dashed border-warm-peach bg-warm-peach/20 hover:bg-warm-peach/40 text-warm-terracotta-dark cursor-pointer transition-all"
              >
                <Icon className="w-6 h-6 text-warm-terracotta" />
                <span className="text-xs font-semibold">{label}</span>
                <input
                  type="file"
                  accept="image/*"
                  capture={camera ? 'environment' : undefined}
                  onChange={handlePhoto}
                  className="sr-only"
                />
              </label>
            ))}
          </div>
        )}

        <input
          type="text"
          aria-label="O que aconteceu?"
          placeholder="O que aconteceu?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full px-3.5 py-2.5 rounded-xl bg-canvas-sand border border-border-linen text-sm text-ink focus:outline-none focus:border-warm-terracotta"
        />

        <div className="flex flex-wrap gap-2" role="group" aria-label="De quem é o momento">
          {children.map((child) => (
            <button
              key={child.id}
              type="button"
              aria-pressed={childId === child.id}
              onClick={() => setChildId(child.id)}
              className={chipClass(childId === child.id)}
            >
              {child.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Categoria">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
              className={chipClass(category === item)}
            >
              {item}
            </button>
          ))}
        </div>

        <textarea
          aria-label="Detalhes"
          placeholder="Quer contar mais? (opcional)"
          value={narrative}
          onChange={(e) => setNarrative(e.target.value)}
          rows={2}
          className="w-full px-3.5 py-2.5 rounded-xl bg-canvas-sand border border-border-linen text-sm text-ink focus:outline-none focus:border-warm-terracotta font-serif italic"
        />

        {error && <p role="alert" className="text-xs text-red-600">{error}</p>}

        <button
          type="submit"
          className="w-full px-5 py-3 rounded-xl bg-warm-terracotta hover:bg-warm-terracotta-dark text-white text-sm font-semibold shadow-warm-sm"
        >
          Salvar momento
        </button>
      </form>
    </div>
  );
};
