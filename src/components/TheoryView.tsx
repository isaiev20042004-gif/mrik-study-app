import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Brain,
  ChevronRight,
  GraduationCap,
  Lightbulb,
  Search,
  Sparkles,
} from 'lucide-react';
import { FeynmanState, Topic } from '../types';
import { FormulaBlock, MathText } from './MathText';
import { InteractiveLab } from './InteractiveLabs';

interface TheoryViewProps {
  topics: Topic[];
  selectedTopicId: string;
  feynmanMap: Record<string, FeynmanState>;
  onSelectTopic: (id: string) => void;
  onGoFeynman: (id: string) => void;
  onGoFlashcardsTopic: (id: string) => void;
}

export const TheoryView: React.FC<TheoryViewProps> = ({
  topics,
  selectedTopicId,
  feynmanMap,
  onSelectTopic,
  onGoFeynman,
  onGoFlashcardsTopic,
}) => {
  const [search, setSearch] = useState('');
  const [sectionFilter, setSectionFilter] = useState<'all' | 'separation' | 'metrology'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return topics.filter((t) => {
      if (sectionFilter !== 'all' && t.section !== sectionFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.essence10s.toLowerCase().includes(q) ||
        t.subCategory.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [topics, search, sectionFilter]);

  const current = topics.find((t) => t.id === selectedTopicId) ?? topics[0];
  const currentIdx = topics.findIndex((t) => t.id === current.id);

  return (
    <div className="theory-layout">
      <aside className="topic-sidebar">
        <div className="sidebar-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Поиск по билетам, формулам, реагентам..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="sidebar-filters">
          <button className={sectionFilter === 'all' ? 'active' : ''} onClick={() => setSectionFilter('all')}>
            Все (36)
          </button>
          <button className={sectionFilter === 'separation' ? 'active' : ''} onClick={() => setSectionFilter('separation')}>
            Р1: МРиК (24)
          </button>
          <button className={sectionFilter === 'metrology' ? 'active' : ''} onClick={() => setSectionFilter('metrology')}>
            Р2: Метр. (12)
          </button>
        </div>
        <div className="topic-list">
          {filtered.map((t) => {
            const conf = feynmanMap[t.id]?.confidence ?? 0;
            return (
              <button
                key={t.id}
                className={`topic-nav-item ${t.id === current.id ? 'active' : ''}`}
                onClick={() => onSelectTopic(t.id)}
              >
                <span className={`badge-num ${t.section === 'metrology' ? 'metro' : ''}`}>
                  {t.section === 'separation' ? t.number : `М${t.number}`}
                </span>
                <div className="topic-nav-text">
                  <div className="topic-nav-title">{t.title}</div>
                  <div className="topic-nav-meta">
                    {t.subCategory} {conf > 0 ? `• ${conf}%` : ''}
                  </div>
                </div>
              </button>
            );
          })}
          {filtered.length === 0 && <div className="empty-note">Ничего не найдено</div>}
        </div>
      </aside>

      <main className="topic-detail">
        <div className="topic-header">
          <div className="topic-breadcrumbs">
            <span>{current.section === 'separation' ? 'Раздел 1. МРиК' : 'Раздел 2. Метрология'}</span>
            <ChevronRight size={14} />
            <span>{current.subCategory}</span>
            <ChevronRight size={14} />
            <span>Вопрос {current.number}</span>
          </div>
          <h2>{current.title}</h2>
          <div className="topic-actions-bar">
            <button className="btn primary sm" onClick={() => onGoFeynman(current.id)}>
              <GraduationCap size={16} /> Объяснить по Фейнману
            </button>
            <button className="btn secondary sm" onClick={() => onGoFlashcardsTopic(current.id)}>
              <Brain size={16} /> Карточки ({current.flashcards.length})
            </button>
          </div>
        </div>

        <div className="essence-card">
          <div className="essence-title">
            <Sparkles size={16} /> Суть за 10 секунд
          </div>
          <p className="essence-body"><MathText text={current.essence10s} /></p>
          <div className="analogy-box">
            <Lightbulb size={16} />
            <div>
              <strong>Образная аналогия (Diffused Mode):</strong> <MathText text={current.analogy} />
            </div>
          </div>
        </div>

        <div className="chunks-container">
          {current.chunks.map((chunk, i) => (
            <div key={i} className="chunk-card">
              <div className="chunk-index">Чанк {i + 1}</div>
              <h3><MathText text={chunk.title} /></h3>
              <div className="chunk-body">
                {chunk.body.split('\n').map((line, lIdx) => (
                  <p key={lIdx}><MathText text={line} /></p>
                ))}
              </div>
              {chunk.highlight && (
                <div className="chunk-highlight">
                  <MathText text={chunk.highlight} />
                </div>
              )}
            </div>
          ))}
        </div>

        {current.formulas.length > 0 && (
          <div className="formulas-panel">
            <h3>Ключевые формулы и уравнения</h3>
            <div className="formulas-grid">
              {current.formulas.map((f, idx) => (
                <div key={idx} className="formula-card">
                  <div className="formula-label">{f.label}</div>
                  <FormulaBlock latex={f.latex} />
                  <div className="formula-meaning"><MathText text={f.meaning} /></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {current.labId && <InteractiveLab labId={current.labId} />}

        <div className="trap-card">
          <div className="trap-title">
            <AlertTriangle size={18} /> На чём ловят на коллоквиуме
          </div>
          <p><MathText text={current.examTrap} /></p>
        </div>

        <div className="topic-footer-nav">
          <button
            className="btn secondary"
            disabled={currentIdx <= 0}
            onClick={() => onSelectTopic(topics[currentIdx - 1].id)}
          >
            ← Предыдущий вопрос
          </button>
          <button
            className="btn primary"
            disabled={currentIdx >= topics.length - 1}
            onClick={() => onSelectTopic(topics[currentIdx + 1].id)}
          >
            Следующий вопрос →
          </button>
        </div>
      </main>
    </div>
  );
};
