import React, { useState } from 'react';
import { ComparisonTableData } from '../data/sequences_and_tables';
import { Topic } from '../types';
import { FormulaBlock, MathText } from './MathText';

interface CheatsheetViewProps {
  tables: ComparisonTableData[];
  topics: Topic[];
  onOpenTopic: (topicId: string) => void;
}

export const CheatsheetView: React.FC<CheatsheetViewProps> = ({ tables, topics, onOpenTopic }) => {
  const [subTab, setSubTab] = useState<'tables' | 'formulas'>('tables');

  const allFormulas = topics.flatMap((t) =>
    t.formulas.map((f) => ({
      ...f,
      topicId: t.id,
      ref: t.section === 'separation' ? `Р1 №${t.number}` : `Р2 №${t.number}`,
      topicTitle: t.title,
    }))
  );

  return (
    <div className="cheat-wrap">
      <div className="quiz-subtabs">
        <button className={subTab === 'tables' ? 'active' : ''} onClick={() => setSubTab('tables')}>
          Сравнительные таблицы (не перепутаешь на защите!)
        </button>
        <button className={subTab === 'formulas' ? 'active' : ''} onClick={() => setSubTab('formulas')}>
          Все формулы и уравнения курса ({allFormulas.length})
        </button>
      </div>

      {subTab === 'tables' ? (
        <div className="tables-stack">
          {tables.map((tbl) => (
            <div key={tbl.id} className="panel table-panel">
              <h3>{tbl.title}</h3>
              <p className="muted">{tbl.subtitle}</p>
              <div className="table-scroll">
                <table className="cmp-table">
                  <thead>
                    <tr>
                      {tbl.headers.map((h) => <th key={h}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {tbl.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className={cIdx === 0 ? 'first-col' : ''}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="formulas-grid master">
          {allFormulas.map((f, idx) => (
            <div key={idx} className="formula-card clickable" onClick={() => onOpenTopic(f.topicId)}>
              <div className="formula-top">
                <span className="formula-ref">{f.ref}</span>
                <span className="formula-label">{f.label}</span>
              </div>
              <FormulaBlock latex={f.latex} />
              <div className="formula-meaning"><MathText text={f.meaning} /></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
