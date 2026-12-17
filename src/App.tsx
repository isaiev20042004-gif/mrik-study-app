import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Brain,
  Download,
  GraduationCap,
  LayoutDashboard,
  Moon,
  Shuffle,
  Sun,
  Table2,
  X,
} from 'lucide-react';
import { ALL_TOPICS, COMPARISON_TABLES, SEQUENCE_PUZZLES } from './data/sequences_and_tables';
import { CardMemoryState, FeynmanState, Rating, StudyStats } from './types';
import { scheduleCard } from './utils/fsrs';
import { DashboardView } from './components/DashboardView';
import { TheoryView } from './components/TheoryView';
import { FlashcardsView } from './components/FlashcardsView';
import { FeynmanView } from './components/FeynmanView';
import { QuizAndSequencesView } from './components/QuizAndSequencesView';
import { CheatsheetView } from './components/CheatsheetView';

type Tab = 'dashboard' | 'theory' | 'flashcards' | 'feynman' | 'quiz' | 'cheatsheet';

const STORAGE_KEY = 'mrik_study_app_v1';

interface PersistedData {
  memory: Record<string, CardMemoryState>;
  feynman: Record<string, FeynmanState>;
  stats: StudyStats;
  theme: 'light' | 'dark';
}

const DEFAULT_DATA: PersistedData = {
  memory: {},
  feynman: {},
  stats: {
    totalReviews: 0,
    streakDays: 1,
    lastStudyDate: new Date().toISOString().slice(0, 10),
    quizCorrect: 0,
    quizTotal: 0,
  },
  theme: 'light',
};

function loadState(): PersistedData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DATA;
    return { ...DEFAULT_DATA, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_DATA;
  }
}

export function App() {
  const [data, setData] = useState<PersistedData>(loadState);
  const [tab, setTab] = useState<Tab>('dashboard');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(ALL_TOPICS[0].id);
  const [fcFilter, setFcFilter] = useState<string>('due');
  const [showScience, setShowScience] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage quota errors
    }
    document.documentElement.setAttribute('data-theme', data.theme);
  }, [data]);

  const handleRateCard = (cardId: string, rating: Rating) => {
    setData((prev) => {
      const nextCard = scheduleCard(prev.memory[cardId], cardId, rating);
      return {
        ...prev,
        memory: { ...prev.memory, [cardId]: nextCard },
        stats: {
          ...prev.stats,
          totalReviews: prev.stats.totalReviews + 1,
          lastStudyDate: new Date().toISOString().slice(0, 10),
        },
      };
    });
  };

  const handleSaveFeynman = (topicId: string, fState: FeynmanState) => {
    setData((prev) => ({
      ...prev,
      feynman: { ...prev.feynman, [topicId]: fState },
    }));
  };

  const handleRecordQuiz = (correct: boolean) => {
    setData((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        totalReviews: prev.stats.totalReviews + 1,
        quizCorrect: prev.stats.quizCorrect + (correct ? 1 : 0),
        quizTotal: prev.stats.quizTotal + 1,
      },
    }));
  };

  const exportProgress = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mrik-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Обзор и план', icon: <LayoutDashboard size={17} /> },
    { id: 'theory', label: 'Теория и схемы', icon: <BookOpen size={17} /> },
    { id: 'flashcards', label: 'Карточки (FSRS)', icon: <Brain size={17} /> },
    { id: 'feynman', label: 'Фейнман (билеты)', icon: <GraduationCap size={17} /> },
    { id: 'quiz', label: 'Тесты и ряды', icon: <Shuffle size={17} /> },
    { id: 'cheatsheet', label: 'Шпаргалки', icon: <Table2 size={17} /> },
  ];

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="brand" onClick={() => setTab('dashboard')}>
          <span className="brand-mark">МРиК</span>
          <span className="brand-sub">Коллоквиум-тренажер</span>
        </div>

        <nav className="nav-tabs">
          {navItems.map((n) => (
            <button
              key={n.id}
              className={`nav-tab ${tab === n.id ? 'active' : ''}`}
              onClick={() => setTab(n.id)}
            >
              {n.icon}
              <span>{n.label}</span>
            </button>
          ))}
        </nav>

        <div className="nav-right">
          <button
            className="icon-btn"
            onClick={exportProgress}
            title="Скачать резервную копию прогресса (JSON)"
          >
            <Download size={17} />
          </button>
          <button
            className="icon-btn"
            onClick={() => setData((p) => ({ ...p, theme: p.theme === 'light' ? 'dark' : 'light' }))}
            title="Сменить тему"
          >
            {data.theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </div>
      </header>

      <main className="main-container">
        {tab === 'dashboard' && (
          <DashboardView
            topics={ALL_TOPICS}
            memory={data.memory}
            feynmanMap={data.feynman}
            stats={data.stats}
            onStartFlashcards={(f = 'due') => {
              setFcFilter(f);
              setTab('flashcards');
            }}
            onStartInterleavedQuiz={() => setTab('quiz')}
            onOpenFeynmanRandom={() => {
              const rand = ALL_TOPICS[Math.floor(Math.random() * ALL_TOPICS.length)];
              setSelectedTopicId(rand.id);
              setTab('feynman');
            }}
            onOpenTopic={(id) => {
              setSelectedTopicId(id);
              setTab('theory');
            }}
            onShowScienceModal={() => setShowScience(true)}
          />
        )}

        {tab === 'theory' && (
          <TheoryView
            topics={ALL_TOPICS}
            selectedTopicId={selectedTopicId}
            feynmanMap={data.feynman}
            onSelectTopic={setSelectedTopicId}
            onGoFeynman={(id) => {
              setSelectedTopicId(id);
              setTab('feynman');
            }}
            onGoFlashcardsTopic={(id) => {
              setFcFilter(id);
              setTab('flashcards');
            }}
          />
        )}

        {tab === 'flashcards' && (
          <FlashcardsView
            topics={ALL_TOPICS}
            memory={data.memory}
            initialFilter={fcFilter}
            onRateCard={handleRateCard}
          />
        )}

        {tab === 'feynman' && (
          <FeynmanView
            topics={ALL_TOPICS}
            selectedTopicId={selectedTopicId}
            feynmanMap={data.feynman}
            onSelectTopic={setSelectedTopicId}
            onSaveFeynman={handleSaveFeynman}
            onOpenTheory={(id) => {
              setSelectedTopicId(id);
              setTab('theory');
            }}
          />
        )}

        {tab === 'quiz' && (
          <QuizAndSequencesView
            topics={ALL_TOPICS}
            sequences={SEQUENCE_PUZZLES}
            onRecordQuizResult={handleRecordQuiz}
          />
        )}

        {tab === 'cheatsheet' && (
          <CheatsheetView
            tables={COMPARISON_TABLES}
            topics={ALL_TOPICS}
            onOpenTopic={(id) => {
              setSelectedTopicId(id);
              setTab('theory');
            }}
          />
        )}
      </main>

      {showScience && (
        <div className="modal-backdrop" onClick={() => setShowScience(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Научная база тренажера</h3>
              <button className="icon-btn" onClick={() => setShowScience(false)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <p>Вместо пассивного перечитывания и подчеркивания (которое в исследовании <em>Dunlosky et al., 2013</em> признано низкоэффективным) приложение объединяет 6 доказанных методов когнитивной науки:</p>
              <ul>
                <li><strong>Чанкинг и образные аналогии</strong> (<em>A Mind for Numbers</em>, Барбара Оакли): каждый из 36 билетов сжат до сути за 10 секунд и 2–4 смысловых блоков, не перегружающих рабочую память.</li>
                <li><strong>Двойное кодирование (Dual Coding)</strong> (Оливер Кавильоли, Пайвио): интерактивные лаборатории для экстракции, кривых pH, подавителя ИХ, мишени ГОСТ ИСО 5725 и критерия 3s связывают текст со зрительными моделями.</li>
                <li><strong>Активное припоминание + Elaboration</strong> (<em>Make It Stick</em>, Родигер и Макдэниел): ответы скрыты по умолчанию; после проверки карточка объясняет <em>почему</em> это так (Elaborative Interrogation).</li>
                <li><strong>Алгоритм FSRS</strong> (модель 3 компонентов памяти — Stability, Difficulty, Retrievability): планирует повторение ровно перед точкой забывания.</li>
                <li><strong>Техника Фейнмана и самообъяснение</strong> (<em>Ultralearning</em>, Скотт Янг): устный/письменный пересказ билета без подсказок + пошаговый чек-лист для разрушения «иллюзии знания».</li>
                <li><strong>Интерливинг (перемешивание) и сравнительные таблицы</strong> (<em>Powerful Teaching</em>, Агарвал): тесты и таблицы сталкивают похожие понятия (K_D vs D, Поверка vs Калибровка), чтобы вы не путали их на защите.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
