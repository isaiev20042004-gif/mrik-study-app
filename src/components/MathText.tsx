import React from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
}

function renderMathAndCode(segment: string, keyPrefix: string): React.ReactNode[] {
  const parts = segment.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$|`[^`]+`)/g);
  return parts.map((part, idx) => {
    const k = `${keyPrefix}-${idx}`;
    if (part.startsWith('$$') && part.endsWith('$$')) {
      const expr = part.slice(2, -2).trim();
      try {
        const html = katex.renderToString(expr, { displayMode: true, throwOnError: false });
        return <span key={k} className="math-block" dangerouslySetInnerHTML={{ __html: html }} />;
      } catch {
        return <code key={k}>{expr}</code>;
      }
    }
    if (part.startsWith('$') && part.endsWith('$')) {
      const expr = part.slice(1, -1).trim();
      try {
        const html = katex.renderToString(expr, { displayMode: false, throwOnError: false });
        return <span key={k} className="math-inline" dangerouslySetInnerHTML={{ __html: html }} />;
      } catch {
        return <code key={k}>{expr}</code>;
      }
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={k} className="inline-code">{part.slice(1, -1)}</code>;
    }
    return <React.Fragment key={k}>{part}</React.Fragment>;
  });
}

/**
 * Renders **bold** (including math inside bold), $$block math$$, $inline math$, and `code`.
 */
export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const boldParts = text.split(/(\*\*[^*]+?\*\*)/g);

  return (
    <span className={className}>
      {boldParts.map((bp, bIdx) => {
        if (bp.startsWith('**') && bp.endsWith('**')) {
          return <strong key={bIdx}>{renderMathAndCode(bp.slice(2, -2), `b${bIdx}`)}</strong>;
        }
        return <React.Fragment key={bIdx}>{renderMathAndCode(bp, `p${bIdx}`)}</React.Fragment>;
      })}
    </span>
  );
};

export const FormulaBlock: React.FC<{ latex: string }> = ({ latex }) => {
  try {
    const html = katex.renderToString(latex, { displayMode: true, throwOnError: false });
    return <div className="formula-katex" dangerouslySetInnerHTML={{ __html: html }} />;
  } catch {
    return <pre>{latex}</pre>;
  }
};
