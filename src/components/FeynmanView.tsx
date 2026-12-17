import React, { useState } from 'react';
import { CheckSquare, Eye, HelpCircle, Shuffle, Square, ArrowRight } from 'lucide-react';
import { FeynmanState, Topic } from '../types';
import { MathText } from './MathText';

interface FeynmanViewProps {
  topics: Topic[];
  selectedTopicId: string;
  feynmanMap: Record<string, FeynmanState>;
  onSelectTopic: (id: string) => void;
  onSaveFeynman: (topicId: string, state: FeynmanState) => void;
  onOpenTheory: (topicId: string) => void;
}

export const FeynmanView: React.FC<FeynmanViewProps> = ({
  topics,
  selectedTopicId,
  feynmanMap,
  onSelectTopic,
  onSaveFeynman,
  onOpenTheory,
}) => {
  const topic = topics.find((t) => t.id === selectedTopicId) ?? topics[0];
  const saved = feynmanMap[topic.id];

  const [notes, setNotes] = useState(saved?.notes ?? '');
  const [checked, setChecked] = useState<number[]>(saved?.checkedIndices ?? []);
  const [showHints, setShowHints] = useState(false);
  const [showRubric, setShowRubric] = useState(false);

  const syncTopic = (t: Topic) => {
    onSelectTopic(t.id);
    const s = feynmanMap[t.id];
    setNotes(s?.notes ?? '');
    setChecked(s?.checkedIndices ?? []);
    setShowHints(false);
    setShowRubric(false);
  };

  const pickRandom = () => {
    const others = topics.filter((t) => t.id !== topic.id);
    const rand = others[Math.floor(Math.random() * others.length)] ?? topics[0];
    syncTopic(rand);
  };

  const toggleCheck = (idx: number) => {
    const next = checked.includes(idx) ? checked.filter((i) => i !== idx) : [...checked, idx];
    setChecked(next);
    const confidence = Math.round((next.length / topic.feynmanRubric.length) * 100);
    onSaveFeynman(topic.id, {
      topicId: topic.id,
      notes,
      checkedIndices: next,
      confidence,
      updatedAt: Date.now(),
    });
  };

  const handleNotesBlur = () => {
    const confidence = Math.round((checked.length / topic.feynmanRubric.length) * 100);
    onSaveFeynman(topic.id, {
      topicId: topic.id,
      notes,
      checkedIndices: checked,
      confidence,
      updatedAt: Date.now(),
    });
  };

  const scorePct = Math.round((checked.length / topic.feynmanRubric.length) * 100);

  return (
    <div className="feynman-wrap">
      <div className="feynman-top-bar">
        <div className="feynman-selector">
          <label>Билет для проверки:</label>
          <select value={topic.id} onChange={(e) => {
            const t = topics.find((x) => x.id === e.target.value);
            if (t) syncTopic(t);
          }}>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.section === 'separation' ? `Р1 №${t.number}` : `Р2 №${t.number}`} — {t.title} ({feynmanMap[t.id]?.confidence ?? 0}%)
              </option>
            ))}
          </select>
        </div>
        <button className="btn secondary sm" onClick={pickRandom}>
          <Shuffle size={16} /> Случайный билет
        </button>
      </div>

      <div className="feynman-card">
        <div className="feynman-method-badge">Метод Фейнмана (Ultralearning / Self-Explanation)</div>
        <h2>{topic.section === 'separation' ? `Раздел 1, Вопрос ${topic.number}` : `Раздел 2, Вопрос ${topic.number}`}: {topic.title}</h2>
        <p className="muted">
          Не подглядывая в конспект, объясните тему простыми словами так, будто рассказываете однокурснику, запишите ключевые формулы и условия. Это разрушает «иллюзию знания».
        </p>

        <div className="feynman-hints-row">
          <button className="btn ghost sm" onClick={() => setShowHints(!showHints)}>
            <HelpCircle size={15} /> {showHints ? 'Скрыть ключевые слова' : 'Подсказка (ключевые слова)'}
          </button>
          {showHints && (
            <div className="keyword-chips">
              {topic.keywords.map((k) => <span key={k} className="kw-chip">{k}</span>)}
            </div>
          )}
        </div>

        <textarea
          className="feynman-textarea"
          rows={6}
          placeholder="Ваш черновик ответа: 1) Определение простыми словами... 2) Формула/механизм... 3) От чего зависит и где применяется..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={handleNotesBlur}
        />

        <div className="feynman-reveal-row">
          <button className="btn primary" onClick={() => setShowRubric(!showRubric)}>
            <Eye size={17} /> {showRubric ? 'Скрыть чек-лист проверки' : 'Сверить с эталонным чек-листом'}
          </button>
          <div className="feynman-score-pill">
            Готовность по билету: <strong>{scorePct}%</strong> ({checked.length}/{topic.feynmanRubric.length})
          </div>
        </div>

        {showRubric && (
          <div className="rubric-box">
            <h4>Отметьте пункты, которые вы действительно вспомнили без подсказки:</h4>
            <div className="rubric-list">
              {topic.feynmanRubric.map((item, idx) => {
                const isDone = checked.includes(idx);
                return (
                  <button key={idx} className={`rubric-item ${isDone ? 'checked' : ''}`} onClick={() => toggleCheck(idx)}>
                    {isDone ? <CheckSquare size={18} className="ok-icon" /> : <Square size={18} />}
                    <span><MathText text={item} /></span>
                  </button>
                );
              })}
            </div>
            <div className="rubric-essence">
              <strong>Краткий эталон:</strong> <MathText text={topic.essence10s} />
              <button className="btn ghost sm" onClick={() => onOpenTheory(topic.id)}>
                Открыть полный разбор билета <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
