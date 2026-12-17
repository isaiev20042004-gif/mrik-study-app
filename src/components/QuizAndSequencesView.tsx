import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, RotateCcw, Shuffle, XCircle } from 'lucide-react';
import { QuizQuestion, SequencePuzzle, Topic } from '../types';
import { MathText } from './MathText';

interface QuizViewProps {
  topics: Topic[];
  sequences: SequencePuzzle[];
  onRecordQuizResult: (correct: boolean) => void;
}

export const QuizAndSequencesView: React.FC<QuizViewProps> = ({
  topics,
  sequences,
  onRecordQuizResult,
}) => {
  const [tab, setTab] = useState<'quiz' | 'sequences'>('quiz');
  const [mode, setMode] = useState<'interleaved' | 's1' | 's2'>('interleaved');
  const [seed, setSeed] = useState(1);
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });

  const questions: (QuizQuestion & { topicTitle: string; sectionLabel: string })[] = useMemo(() => {
    const raw = topics
      .filter((t) => mode === 'interleaved' || (mode === 's1' ? t.section === 'separation' : t.section === 'metrology'))
      .flatMap((t) =>
        t.quiz.map((q) => ({
          ...q,
          topicTitle: t.title,
          sectionLabel: t.section === 'separation' ? `Р1 №${t.number}` : `Р2 №${t.number}`,
        }))
      );
    // Deterministic Fisher-Yates shuffle based on seed
    const arr = [...raw];
    let s = seed * 9301 + 49297;
    for (let i = arr.length - 1; i > 0; i--) {
      s = (s * 16807) % 2147483647;
      const j = s % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [topics, mode, seed]);

  const currentQ = questions[qIdx % Math.max(1, questions.length)];

  const handlePick = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    const isRight = idx === currentQ.correctIndex;
    setScore((prev) => ({ right: prev.right + (isRight ? 1 : 0), total: prev.total + 1 }));
    onRecordQuizResult(isRight);
  };

  const nextQuestion = () => {
    setPicked(null);
    setQIdx((i) => (i + 1 >= questions.length ? 0 : i + 1));
  };

  const reshuffle = () => {
    setSeed((s) => s + 1);
    setQIdx(0);
    setPicked(null);
    setScore({ right: 0, total: 0 });
  };

  return (
    <div className="quiz-wrap">
      <div className="quiz-subtabs">
        <button className={tab === 'quiz' ? 'active' : ''} onClick={() => setTab('quiz')}>
          Интерливинг-тест (перемешанные темы)
        </button>
        <button className={tab === 'sequences' ? 'active' : ''} onClick={() => setTab('sequences')}>
          Тренажер рядов селективности и этапов ({sequences.length})
        </button>
      </div>

      {tab === 'quiz' ? (
        <div className="quiz-box">
          <div className="quiz-controls">
            <div className="fc-filters">
              <button className={mode === 'interleaved' ? 'active' : ''} onClick={() => { setMode('interleaved'); setQIdx(0); setPicked(null); }}>
                Микс (Раздел 1 + 2)
              </button>
              <button className={mode === 's1' ? 'active' : ''} onClick={() => { setMode('s1'); setQIdx(0); setPicked(null); }}>
                Только МРиК (Р1)
              </button>
              <button className={mode === 's2' ? 'active' : ''} onClick={() => { setMode('s2'); setQIdx(0); setPicked(null); }}>
                Только Метрология (Р2)
              </button>
            </div>
            <div className="quiz-score">
              Вопрос {(qIdx % questions.length) + 1}/{questions.length} • Верно: <strong>{score.right}/{score.total}</strong>
              <button className="btn ghost sm" onClick={reshuffle} title="Перемешать заново">
                <Shuffle size={15} />
              </button>
            </div>
          </div>

          {currentQ && (
            <div className="quiz-card">
              <div className="quiz-meta">
                <span>{currentQ.sectionLabel}</span>
                {currentQ.isTrap && <span className="trap-pill">⚠️ Вопрос-ловушка</span>}
              </div>
              <h3 className="quiz-question"><MathText text={currentQ.question} /></h3>
              <div className="quiz-options">
                {currentQ.options.map((opt, idx) => {
                  const isCorrect = idx === currentQ.correctIndex;
                  const cls =
                    picked === null
                      ? ''
                      : isCorrect
                        ? 'correct'
                        : picked === idx
                          ? 'wrong'
                          : 'dim';
                  return (
                    <button key={idx} className={`quiz-opt ${cls}`} onClick={() => handlePick(idx)} disabled={picked !== null}>
                      <span className="opt-letter">{String.fromCharCode(65 + idx)}</span>
                      <span><MathText text={opt} /></span>
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <div className={`quiz-feedback ${picked === currentQ.correctIndex ? 'ok' : 'bad'}`}>
                  <div className="fb-head">
                    {picked === currentQ.correctIndex ? (
                      <><CheckCircle2 size={18} /> Верно!</>
                    ) : (
                      <><XCircle size={18} /> Ошибка — обратите внимание:</>
                    )}
                  </div>
                  <p><MathText text={currentQ.explanation} /></p>
                  <button className="btn primary sm" onClick={nextQuestion}>
                    Следующий вопрос →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <SequenceTrainer sequences={sequences} />
      )}
    </div>
  );
};

const SequenceTrainer: React.FC<{ sequences: SequencePuzzle[] }> = ({ sequences }) => {
  const [idx, setIdx] = useState(0);
  const puzzle = sequences[idx];

  const shuffleItems = (arr: string[]) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    // Ensure not already identical if len > 1
    if (copy.length > 1 && copy.every((v, i) => v === arr[i])) {
      [copy[0], copy[1]] = [copy[1], copy[0]];
    }
    return copy;
  };

  const [order, setOrder] = useState<string[]>(() => shuffleItems(puzzle.items));
  const [checked, setChecked] = useState(false);

  const selectPuzzle = (nextIdx: number) => {
    setIdx(nextIdx);
    setOrder(shuffleItems(sequences[nextIdx].items));
    setChecked(false);
  };

  const move = (pos: number, dir: -1 | 1) => {
    const target = pos + dir;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[pos], next[target]] = [next[target], next[pos]];
    setOrder(next);
    setChecked(false);
  };

  const isAllCorrect = order.every((v, i) => v === puzzle.items[i]);

  return (
    <div className="seq-box">
      <div className="seq-list-tabs">
        {sequences.map((s, i) => (
          <button key={s.id} className={i === idx ? 'active' : ''} onClick={() => selectPuzzle(i)}>
            {s.title}
          </button>
        ))}
      </div>

      <div className="quiz-card">
        <h3>{puzzle.title}</h3>
        <p className="muted">{puzzle.instruction}</p>

        <div className="seq-items">
          {order.map((item, i) => {
            const ok = checked && item === puzzle.items[i];
            const bad = checked && item !== puzzle.items[i];
            return (
              <div key={item} className={`seq-item ${ok ? 'ok' : bad ? 'bad' : ''}`}>
                <span className="seq-pos">{i + 1}</span>
                <span className="seq-text">{item}</span>
                <div className="seq-arrows">
                  <button onClick={() => move(i, -1)} disabled={i === 0} title="Выше"><ArrowUp size={15} /></button>
                  <button onClick={() => move(i, 1)} disabled={i === order.length - 1} title="Ниже"><ArrowDown size={15} /></button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="seq-actions">
          <button className="btn primary" onClick={() => setChecked(true)}>
            Проверить порядок
          </button>
          <button className="btn secondary" onClick={() => { setOrder(shuffleItems(puzzle.items)); setChecked(false); }}>
            <RotateCcw size={15} /> Перемешать
          </button>
        </div>

        {checked && (
          <div className={`quiz-feedback ${isAllCorrect ? 'ok' : 'bad'}`}>
            <div className="fb-head">
              {isAllCorrect ? 'Идеально! Полное совпадение!' : 'Есть ошибки — подсвечено красным'}
            </div>
            <p>{puzzle.explanation}</p>
          </div>
        )}
      </div>
    </div>
  );
};
