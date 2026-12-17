export type SectionId = 'separation' | 'metrology';

export type SubCategory =
  | 'Общие основы'
  | 'Экстракция'
  | 'Осаждение и соосаждение'
  | 'Сорбция и хроматография'
  | 'Основы метрологии'
  | 'Средства и поверка'
  | 'Метрология КХА';

export interface TheoryChunk {
  title: string;
  body: string; // supports **bold** and $inline math$ / $$block math$$
  highlight?: string; // key takeaway or example
}

export interface FormulaItem {
  label: string;
  latex: string;
  meaning: string;
}

export interface FlashcardItem {
  id: string;
  topicId: string;
  type: 'recall' | 'cloze' | 'trap';
  prompt: string;
  answer: string;
  elaboration: string; // "Почему это так" (Elaborative Interrogation - Dunlosky 2013)
}

export interface QuizQuestion {
  id: string;
  topicId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  isTrap?: boolean;
}

export interface SequencePuzzle {
  id: string;
  topicId: string;
  title: string;
  instruction: string;
  items: string[]; // in correct order
  explanation: string;
}

export interface Topic {
  id: string; // e.g. 's1-q1'
  section: SectionId;
  number: number;
  subCategory: SubCategory;
  title: string;
  essence10s: string; // "Суть за 10 секунд"
  analogy: string; // concrete intuitive analogy / mental hook
  chunks: TheoryChunk[];
  formulas: FormulaItem[];
  examTrap: string; // "На чём ловят на коллоквиуме"
  feynmanRubric: string[]; // self-check checklist for Feynman mode
  keywords: string[]; // optional 1-word hints in Feynman mode
  labId?:
    | 'extraction'
    | 'selectivity-ph'
    | 'precipitation'
    | 'ion-exchange'
    | 'ion-chromatography'
    | 'spe'
    | 'errors-target'
    | 'lod-calibration'
    | 'metrology-hierarchy';
  flashcards: FlashcardItem[];
  quiz: QuizQuestion[];
}

export type Rating = 1 | 2 | 3 | 4; // 1: Снова, 2: Трудно, 3: Хорошо, 4: Легко

export interface CardMemoryState {
  id: string;
  stability: number; // in days
  difficulty: number; // 1..10
  reps: number;
  lapses: number;
  lastReview: number; // epoch ms
  due: number; // epoch ms
  lastRating?: Rating;
}

export interface FeynmanState {
  topicId: string;
  notes: string;
  checkedIndices: number[];
  confidence: number; // 0..100
  updatedAt: number;
}

export interface StudyStats {
  totalReviews: number;
  streakDays: number;
  lastStudyDate: string; // YYYY-MM-DD
  quizCorrect: number;
  quizTotal: number;
}
