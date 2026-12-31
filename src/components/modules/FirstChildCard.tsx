import React, { useState } from 'react';
import { Heart, Plus } from 'lucide-react';
import { useFamily } from '../../context/FamilyContext';
import { ChildProfileModal } from './ChildProfileModal';

/** Primeira tela de uma família nova: tudo no aplicativo parte de um filho cadastrado. */
export const FirstChildCard: React.FC = () => {
  const { addChild } = useFamily();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="planner-card p-8 max-w-lg mx-auto text-center space-y-4">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-warm-peach-light text-warm-terracotta flex items-center justify-center border border-border-peach">
        <Heart className="w-7 h-7" />
      </div>
      <h2 className="font-serif text-2xl font-semibold text-ink">Vamos começar</h2>
      <p className="text-sm text-ink-muted">
        Cadastre o primeiro filho para liberar a escola, a rotina, os momentos e a saúde.
      </p>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-warm-terracotta hover:bg-warm-terracotta-dark text-white text-sm font-semibold shadow-warm-sm"
      >
        <Plus className="w-4 h-4" />
        <span>Cadastrar filho(a)</span>
      </button>

      <ChildProfileModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        initialChild={null}
        onSave={(child) => addChild(child)}
      />
    </div>
  );
};
