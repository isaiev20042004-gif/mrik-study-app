import React, { useEffect, useMemo, useState } from 'react';
import { Eye, RotateCcw, Sparkles, CheckCircle2 } from 'lucide-react';
import { CardMemoryState, FlashcardItem, Rating, Topic } from '../types';
import { formatIntervalPreview, isDue } from '../utils/fsrs';
import { MathText } from './MathText';

interface FlashcardsViewProps {
  topics: Topic[];
  memory: Record<string, CardMemoryState>;
  initialFilter?: 'due' | 'all' | 's1' | 's2' | string; // string can be topicId
  onRateCard: (cardId: string, rating: Rating) => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  topics,
  memory,
  initialFilter = 'due',
  onRateCard,
}) => {
  const [filter, setFilter] = useState<string>(initialFilter);
  const [revealed, setRevealed] = useState(false);
  const [sessionDone, setSessionDone] = useState(0);
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    setFilter(initialFilter);
    setCursor(0);
    setRevealed(false);
  }, [initialFilter]);

  const topicMap = useMemo(() => new Map(topics.map((t) => [t.id, t])), [topics]);

  const queue: FlashcardItem[] = useMemo(() => {
    const all = topics.flatMap((t) => t.flashcards);
    const now = Date.now();
    if (filter === 'due') {
      const due = all.filter((c) => isDue(memory[c.id] ?? { id: c.id, stability: 0, difficulty: 5, reps: 0, lapses: 0, lastReview: 0, due: 0 }, now));
      return due;
    }
    if (filter === 's1') return all.filter((c) => topicMap.get(c.topicId)?.section === 'separation');
    if (filter === 's2') return all.filter((c) => topicMap.get(c.topicId)?.section === 'metrology');
    if (filter === 'traps') return all.filter((c) => c.type === 'trap' || c.type === 'cloze');
    if (filter === 'all') return all;
    return all.filter((c) => c.topicId === filter);
  }, [topics, memory, filter, topicMap]);

  const currentCard = queue[cursor % Math.max(1, queue.length)];
  const currentTopic = currentCard ? topicMap.get(currentCard.topicId) : undefined;

  const handleRate = (r: Rating) => {
    if (!currentCard) return;
    onRateCard(currentCard.id, r);
    setRevealed(false);
    setSessionDone((n) => n + 1);
    if (filter !== 'due') {
      setCursor((c) => (c + 1 >= queue.length ? 0 : c + 1));
    } else {
      setCursor(0);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!currentCard) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setRevealed(true);
      } else if (revealed) {
        if (e.key === '1') handleRate(1);
        if (e.key === '2') handleRate(2);
        if (e.key === '3') handleRate(3);
        if (e.key === '4') handleRate(4);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const typeLabel = (t: FlashcardItem['type']) =>
    t === 'trap' ? '⚠️ Ловушка коллоквиума' : t === 'cloze' ? '🧩 Формула / пропуск' : '🧠 Активное припоминание';

  return (
    <div className="flashcards-wrap">
      <div className="fc-toolbar">
        <div className="fc-filters">
          <button className={filter === 'due' ? 'active' : ''} onClick={() => { setFilter('due'); setCursor(0); setRevealed(false); }}>
            К повторению сейчас
          </button>
          <button className={filter === 'traps' ? 'active' : ''} onClick={() => { setFilter('traps'); setCursor(0); setRevealed(false); }}>
            Формулы и ловушки
          </button>
          <button className={filter === 's1' ? 'active' : ''} onClick={() => { setFilter('s1'); setCursor(0); setRevealed(false); }}>
            Раздел 1 (МРиК)
          </button>
          <button className={filter === 's2' ? 'active' : ''} onClick={() => { setFilter('s2'); setCursor(0); setRevealed(false); }}>
            Раздел 2 (Метрология)
          </button>
          <button className={filter === 'all' ? 'active' : ''} onClick={() => { setFilter('all'); setCursor(0); setRevealed(false); }}>
            Все карточки
          </button>
        </div>
        <div className="fc-counter">
          В очереди: <strong>{queue.length}</strong> • Пройдено за сессию: <strong>{sessionDone}</strong>
        </div>
      </div>

      {!currentCard ? (
        <div className="fc-empty">
          <CheckCircle2 size={44} className="ok-icon" />
          <h3>Все карточки к текущему моменту повторены!</h3>
          <p>Алгоритм FSRS запланировал следующие повторения как раз перед моментом забывания. Можете переключиться на «Формулы и ловушки» или «Режим Фейнмана».</p>
          <button className="btn secondary" onClick={() => setFilter('all')}>
            <RotateCcw size={16} /> Повторить вне очереди (все карточки)
          </button>
        </div>
      ) : (
        <div className="fc-stage">
          <div className="fc-card">
            <div className="fc-card-top">
              <span className="fc-type-pill">{typeLabel(currentCard.type)}</span>
              {currentTopic && (
                <span className="fc-topic-ref">
                  {currentTopic.section === 'separation' ? `Р1 №${currentTopic.number}` : `Р2 №${currentTopic.number}`} • {currentTopic.subCategory}
                </span>
              )}
            </div>

            <div className="fc-prompt">
              <MathText text={currentCard.prompt} />
            </div>

            {!revealed ? (
              <div className="fc-concealed">
                <p className="muted">Сформулируйте ответ вслух или мысленно — только потом открывайте (эффект тестирования).</p>
                <button className="btn primary lg" onClick={() => setRevealed(true)}>
                  <Eye size={18} /> Показать ответ (Пробел)
                </button>
              </div>
            ) : (
              <div className="fc-revealed">
                <div className="fc-answer-box">
                  <div className="fc-answer-label">Эталонный ответ:</div>
                  <div className="fc-answer-text"><MathText text={currentCard.answer} /></div>
                </div>
                <div className="fc-elab-box">
                  <Sparkles size={15} />
                  <div>
                    <strong>Почему это важно (Elaboration):</strong> <MathText text={currentCard.elaboration} />
                  </div>
                </div>

                <div className="fc-rate-prompt">Оцените, насколько легко удалось вспомнить (FSRS):</div>
                <div className="fc-rating-grid">
                  {([
                    { r: 1 as Rating, label: 'Снова (забыл)', cls: 'r1', key: '1' },
                    { r: 2 as Rating, label: 'Трудно', cls: 'r2', key: '2' },
                    { r: 3 as Rating, label: 'Хорошо', cls: 'r3', key: '3' },
                    { r: 4 as Rating, label: 'Легко', cls: 'r4', key: '4' },
                  ]).map((btn) => (
                    <button key={btn.r} className={`rate-btn ${btn.cls}`} onClick={() => handleRate(btn.r)}>
                      <span className="rate-title">{btn.label}</span>
                      <span className="rate-interval">{formatIntervalPreview(memory[currentCard.id], currentCard.id, btn.r)}</span>
                      <span className="rate-hotkey">клавиша {btn.key}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
