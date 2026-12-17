import React from 'react';
import {
  Brain,
  Flame,
  Layers,
  Sparkles,
  Target,
  Clock,
  BookOpen,
  Shuffle,
  GraduationCap,
} from 'lucide-react';
import { CardMemoryState, FeynmanState, StudyStats, Topic } from '../types';
import { calculateRetrievability, isDue } from '../utils/fsrs';

interface DashboardProps {
  topics: Topic[];
  memory: Record<string, CardMemoryState>;
  feynmanMap: Record<string, FeynmanState>;
  stats: StudyStats;
  onStartFlashcards: (filter?: 'due' | 's1' | 's2') => void;
  onStartInterleavedQuiz: () => void;
  onOpenFeynmanRandom: () => void;
  onOpenTopic: (topicId: string) => void;
  onShowScienceModal: () => void;
}

export const DashboardView: React.FC<DashboardProps> = ({
  topics,
  memory,
  feynmanMap,
  stats,
  onStartFlashcards,
  onStartInterleavedQuiz,
  onOpenFeynmanRandom,
  onOpenTopic,
  onShowScienceModal,
}) => {
  const allCards = topics.flatMap((t) => t.flashcards);
  const now = Date.now();
  const dueCards = allCards.filter((c) => isDue(memory[c.id] ?? { id: c.id, stability: 0, difficulty: 5, reps: 0, lapses: 0, lastReview: 0, due: 0 }, now));
  const reviewedCards = allCards.filter((c) => (memory[c.id]?.reps ?? 0) > 0);
  const avgRetention =
    reviewedCards.length > 0
      ? Math.round(
          (reviewedCards.reduce((sum, c) => sum + calculateRetrievability(memory[c.id], now), 0) /
            reviewedCards.length) *
            100
        )
      : 0;

  const feynmanMastered = topics.filter((t) => {
    const f = feynmanMap[t.id];
    return f && f.confidence >= 80;
  }).length;

  const topicStatus = topics.map((t) => {
    const cards = t.flashcards;
    const retSum = cards.reduce((acc, c) => {
      const m = memory[c.id];
      return acc + (m && m.reps > 0 ? calculateRetrievability(m, now) : 0);
    }, 0);
    const cardScore = cards.length > 0 ? retSum / cards.length : 0;
    const feynmanScore = (feynmanMap[t.id]?.confidence ?? 0) / 100;
    const combined = Math.round(Math.max(cardScore, feynmanScore * 0.9) * 100);
    return { topic: t, mastery: combined };
  });

  const weakTopics = [...topicStatus]
    .sort((a, b) => a.mastery - b.mastery)
    .slice(0, 6);

  return (
    <div className="dashboard">
      <section className="hero-banner">
        <div className="hero-text">
          <div className="eyebrow">
            <Sparkles size={15} /> Научно обоснованный тренажер к коллоквиуму
          </div>
          <h1>МРиК &amp; Метрология КХА: от понимания к твёрдой памяти</h1>
          <p>
            Все <strong>36 билетов</strong> из вашего файла разбиты на смысловые чанки, визуальные симуляторы и карточки с алгоритмом интервального повторения <strong>FSRS</strong>.
          </p>
          <div className="hero-actions">
            <button className="btn primary" onClick={() => onStartFlashcards('due')}>
              <Brain size={18} />
              Повторить к сроку ({dueCards.length})
            </button>
            <button className="btn secondary" onClick={onStartInterleavedQuiz}>
              <Shuffle size={18} />
              Интерливинг-тест
            </button>
            <button className="btn secondary" onClick={onOpenFeynmanRandom}>
              <GraduationCap size={18} />
              Случайный билет (Фейнман)
            </button>
            <button className="btn ghost" onClick={onShowScienceModal}>
              Как это работает научно?
            </button>
          </div>
        </div>
      </section>

      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon blue"><Clock size={20} /></div>
          <div>
            <div className="kpi-val">{dueCards.length} / {allCards.length}</div>
            <div className="kpi-label">Карточек ждут повторения (FSRS)</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon green"><Target size={20} /></div>
          <div>
            <div className="kpi-val">{avgRetention}%</div>
            <div className="kpi-label">Средняя прочность памяти R(t)</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon amber"><Layers size={20} /></div>
          <div>
            <div className="kpi-val">{feynmanMastered} / {topics.length}</div>
            <div className="kpi-label">Билетов сдано по Фейнману (≥80%)</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon purple"><Flame size={20} /></div>
          <div>
            <div className="kpi-val">{stats.totalReviews}</div>
            <div className="kpi-label">Всего активных припоминаний</div>
          </div>
        </div>
      </section>

      <section className="dash-split">
        <div className="panel">
          <div className="panel-head">
            <h3>Карта прогресса по 36 вопросам</h3>
            <span className="muted">Нажмите на билет, чтобы изучить или проверить себя</span>
          </div>
          <div className="heatmap-section-label">Раздел 1. Экстракция, осаждение, сорбция (1–24)</div>
          <div className="heatmap-grid">
            {topicStatus
              .filter((x) => x.topic.section === 'separation')
              .map(({ topic, mastery }) => (
                <button
                  key={topic.id}
                  className={`heat-cell ${mastery >= 80 ? 'high' : mastery >= 40 ? 'mid' : mastery > 0 ? 'low' : 'none'}`}
                  onClick={() => onOpenTopic(topic.id)}
                  title={`№${topic.number}: ${topic.title} (${mastery}%)`}
                >
                  <span className="heat-num">{topic.number}</span>
                  <span className="heat-pct">{mastery}%</span>
                </button>
              ))}
          </div>
          <div className="heatmap-section-label" style={{ marginTop: 14 }}>
            Раздел 2. Метрология и метрология КХА (1–12)
          </div>
          <div className="heatmap-grid">
            {topicStatus
              .filter((x) => x.topic.section === 'metrology')
              .map(({ topic, mastery }) => (
                <button
                  key={topic.id}
                  className={`heat-cell ${mastery >= 80 ? 'high' : mastery >= 40 ? 'mid' : mastery > 0 ? 'low' : 'none'}`}
                  onClick={() => onOpenTopic(topic.id)}
                  title={`М-${topic.number}: ${topic.title} (${mastery}%)`}
                >
                  <span className="heat-num">М{topic.number}</span>
                  <span className="heat-pct">{mastery}%</span>
                </button>
              ))}
          </div>
          <div className="heatmap-legend">
            <span><i className="dot none" /> Не начато</span>
            <span><i className="dot low" /> Слабо (&lt;40%)</span>
            <span><i className="dot mid" /> В процессе</span>
            <span><i className="dot high" /> Уверенно (≥80%)</span>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h3>Приоритет на сегодня (Зона забывания)</h3>
            <span className="muted">Начните с самых слабых билетов</span>
          </div>
          <div className="priority-list">
            {weakTopics.map(({ topic, mastery }) => (
              <button key={topic.id} className="priority-item" onClick={() => onOpenTopic(topic.id)}>
                <div className="priority-tag">
                  {topic.section === 'separation' ? `Р1 • №${topic.number}` : `Р2 • №${topic.number}`}
                </div>
                <div className="priority-info">
                  <div className="priority-title">{topic.title}</div>
                  <div className="priority-sub">{topic.subCategory}</div>
                </div>
                <div className="priority-score">
                  <BookOpen size={15} /> {mastery}%
                </div>
              </button>
            ))}
          </div>

          <div className="forgetting-curve-box">
            <h4>Почему важно повторять по графику FSRS?</h4>
            <svg viewBox="0 0 320 95" className="curve-svg">
              <path d="M 10 15 Q 45 78, 120 84" fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="4 3" />
              <path d="M 10 15 Q 40 55, 70 60 L 70 15 Q 115 48, 165 55 L 165 15 Q 230 35, 305 42" fill="none" stroke="#10b981" strokeWidth="2.5" />
              <text x="12" y="88" fontSize="9" fill="#ef4444">Без повторений (кривая Эббингауза)</text>
              <text x="135" y="13" fontSize="9" fill="#10b981">Интервалы FSRS (удержание ~90%)</text>
            </svg>
          </div>
        </div>
      </section>
    </div>
  );
};
