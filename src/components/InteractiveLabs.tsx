import React, { useState } from 'react';
import { Topic } from '../types';

interface LabProps {
  labId: NonNullable<Topic['labId']>;
}

export const InteractiveLab: React.FC<LabProps> = ({ labId }) => {
  switch (labId) {
    case 'extraction':
      return <ExtractionLab />;
    case 'selectivity-ph':
      return <SelectivityPhLab />;
    case 'precipitation':
      return <PrecipitationLab />;
    case 'ion-exchange':
      return <IonExchangePhLab />;
    case 'ion-chromatography':
      return <IonChromatographyLab />;
    case 'spe':
      return <SpeLab />;
    case 'errors-target':
      return <TargetBullseyeLab />;
    case 'lod-calibration':
      return <LodCalibrationLab />;
    case 'metrology-hierarchy':
      return <MetrologyDecisionLab />;
  }
};

const ExtractionLab: React.FC = () => {
  const [D, setD] = useState(9);
  const [ratio, setRatio] = useState(10); // V_в / V_о
  const [n, setN] = useState(3);

  const singleR = (100 * D) / (D + ratio);
  // Multi-stage with same total organic volume divided into n portions: each portion has V_о/n -> ratio_each = ratio * n
  const alphaSplit = Math.pow(1 / (1 + D / (ratio * n)), n);
  const rSplitSameVol = (1 - alphaSplit) * 100;
  // Multi-stage with n fresh portions each of volume V_о:
  const alphaFresh = Math.pow(1 / (1 + D / ratio), n);
  const rFresh = (1 - alphaFresh) * 100;

  return (
    <div className="lab-card">
      <div className="lab-header">
        <span className="lab-badge">Интерактивная лаборатория (Dual Coding)</span>
        <h4>Симулятор однократной и многократной экстракции</h4>
      </div>
      <div className="lab-controls">
        <label>
          <span>Коэффициент распределения D: <strong>{D}</strong></span>
          <input type="range" min={1} max={50} value={D} onChange={(e) => setD(+e.target.value)} />
        </label>
        <label>
          <span>Отношение объемов V_в / V_о: <strong>{ratio}:1</strong></span>
          <input type="range" min={1} max={25} value={ratio} onChange={(e) => setRatio(+e.target.value)} />
        </label>
        <label>
          <span>Число порций n: <strong>{n}</strong></span>
          <input type="range" min={1} max={6} value={n} onChange={(e) => setN(+e.target.value)} />
        </label>
      </div>
      <div className="lab-metrics">
        <div className="metric-box">
          <div className="metric-label">1 экстракция (весь V_о сразу)</div>
          <div className="metric-value">{singleR.toFixed(1)}%</div>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${singleR}%` }} /></div>
        </div>
        <div className="metric-box">
          <div className="metric-label">{n} порций по V_о/{n} (тот же расход растворителя!)</div>
          <div className="metric-value accent">{rSplitSameVol.toFixed(1)}%</div>
          <div className="bar-track"><div className="bar-fill accent" style={{ width: `${rSplitSameVol}%` }} /></div>
        </div>
        <div className="metric-box">
          <div className="metric-label">{n} свежих порций по V_о</div>
          <div className="metric-value success">{rFresh.toFixed(2)}%</div>
          <div className="bar-track"><div className="bar-fill success" style={{ width: `${rFresh}%` }} /></div>
        </div>
      </div>
      <p className="lab-insight">
        💡 Вывод: даже без увеличения расхода растворителя дробление на {n} порций поднимает извлечение с <strong>{singleR.toFixed(1)}%</strong> до <strong>{rSplitSameVol.toFixed(1)}%</strong>. Количественным считается R ≥ 95–99%.
      </p>
    </div>
  );
};

const SelectivityPhLab: React.FC = () => {
  const [ph1, setPh1] = useState(3.0);
  const [ph2, setPh2] = useState(6.5);
  const [charge, setCharge] = useState(2);
  const [currentPh, setCurrentPh] = useState(4.7);

  const calcR = (ph: number, phHalf: number, n: number) => {
    const logD = n * (ph - phHalf);
    const D = Math.pow(10, logD);
    return (100 * D) / (D + 1);
  };

  const r1 = calcR(currentPh, ph1, charge);
  const r2 = calcR(currentPh, ph2, charge);
  const deltaPh = Math.abs(ph2 - ph1);

  const buildPath = (phHalf: number) => {
    const pts: string[] = [];
    for (let x = 0; x <= 10; x += 0.2) {
      const r = calcR(x, phHalf, charge);
      const svgX = 35 + (x / 10) * 320;
      const svgY = 145 - (r / 100) * 120;
      pts.push(`${x === 0 ? 'M' : 'L'}${svgX.toFixed(1)},${svgY.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const curX = 35 + (currentPh / 10) * 320;

  return (
    <div className="lab-card">
      <div className="lab-header">
        <span className="lab-badge">График разделения R = f(pH)</span>
        <h4>Кривые экстракции двух металлов (Вопр. 8)</h4>
      </div>
      <div className="lab-controls">
        <label>
          <span>pH₁/₂ Металла A: <strong>{ph1.toFixed(1)}</strong></span>
          <input type="range" min={1} max={8} step={0.5} value={ph1} onChange={(e) => setPh1(+e.target.value)} />
        </label>
        <label>
          <span>pH₁/₂ Металла B: <strong>{ph2.toFixed(1)}</strong></span>
          <input type="range" min={2} max={9} step={0.5} value={ph2} onChange={(e) => setPh2(+e.target.value)} />
        </label>
        <label>
          <span>Текущий pH опыта: <strong>{currentPh.toFixed(1)}</strong></span>
          <input type="range" min={0} max={10} step={0.1} value={currentPh} onChange={(e) => setCurrentPh(+e.target.value)} />
        </label>
        <label>
          <span>Заряд иона n (наклон): <strong>{charge}+</strong></span>
          <input type="range" min={1} max={3} step={1} value={charge} onChange={(e) => setCharge(+e.target.value)} />
        </label>
      </div>
      <svg viewBox="0 0 380 175" className="lab-svg">
        <line x1="35" y1="25" x2="35" y2="145" stroke="currentColor" opacity="0.3" />
        <line x1="35" y1="145" x2="355" y2="145" stroke="currentColor" opacity="0.3" />
        <line x1="35" y1="85" x2="355" y2="85" stroke="currentColor" strokeDasharray="4 4" opacity="0.25" />
        <text x="6" y="88" fontSize="10" fill="currentColor" opacity="0.7">50%</text>
        <text x="4" y="30" fontSize="10" fill="currentColor" opacity="0.7">100%</text>
        <text x="180" y="166" fontSize="10" fill="currentColor" opacity="0.7">pH (0 → 10)</text>
        <path d={buildPath(ph1)} fill="none" stroke="#3b82f6" strokeWidth="2.5" />
        <path d={buildPath(ph2)} fill="none" stroke="#f59e0b" strokeWidth="2.5" />
        <line x1={curX} y1="20" x2={curX} y2="145" stroke="#10b981" strokeWidth="2" strokeDasharray="3 3" />
        <circle cx={curX} cy={145 - (r1 / 100) * 120} r="4.5" fill="#3b82f6" />
        <circle cx={curX} cy={145 - (r2 / 100) * 120} r="4.5" fill="#f59e0b" />
      </svg>
      <div className="lab-legend">
        <span style={{ color: '#3b82f6' }}>● Металл A: R = {r1.toFixed(1)}%</span>
        <span style={{ color: '#f59e0b' }}>● Металл B: R = {r2.toFixed(1)}%</span>
        <span>ΔpH₁/₂ = <strong>{deltaPh.toFixed(1)}</strong> {deltaPh >= 2.5 ? '✅ Разделение возможно (≥ 2–3)' : '⚠️ Мало (нужно ≥ 2–3)'}</span>
      </div>
    </div>
  );
};

const PrecipitationLab: React.FC = () => {
  const [mode, setMode] = useState<'direct' | 'homogeneous'>('direct');
  return (
    <div className="lab-card">
      <div className="lab-header">
        <span className="lab-badge">Сравнение кристаллизации</span>
        <h4>Прямое осаждение vs Осаждение из гомогенных растворов</h4>
      </div>
      <div className="lab-toggle-row">
        <button className={mode === 'direct' ? 'active' : ''} onClick={() => setMode('direct')}>
          Обычное (приливание извне)
        </button>
        <button className={mode === 'homogeneous' ? 'active' : ''} onClick={() => setMode('homogeneous')}>
          Гомогенное (гидролиз мочевины)
        </button>
      </div>
      <div className="precip-compare">
        {mode === 'direct' ? (
          <div className="precip-box warn">
            <div className="precip-visual">
              <span className="dot sm" /><span className="dot sm" /><span className="dot sm" /><span className="dot sm" />
              <span className="dot sm trap" /><span className="dot sm" /><span className="dot sm trap" /><span className="dot sm" />
            </div>
            <div>
              <strong>Локальное пересыщение в точке падения капли!</strong>
              <p>Массовое зародышеобразование → мелкие/аморфные хлопья с огромной поверхностью → сильная адсорбция и окклюзия примесей, плохо фильтруется.</p>
            </div>
          </div>
        ) : (
          <div className="precip-box ok">
            <div className="precip-visual">
              <span className="crystal" /><span className="crystal" /><span className="crystal" />
            </div>
            <div>
              <strong>(NH₂)₂CO + H₂O → CO₂↑ + 2NH₃ равномерно по всему объему</strong>
              <p>Относительное пересыщение минимально → новых зародышей мало, растут крупные плотные кристаллы с малой поверхностью → чистый осадок, быстрое фильтрование.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const IonExchangePhLab: React.FC = () => {
  const [ph, setPh] = useState(7);
  const resins = [
    { name: 'Сильнокислотный катионит (-SO₃H)', example: 'КУ-2-8, Dowex 50', active: true, range: 'pH 0–14' },
    { name: 'Слабокислотный катионит (-COOH)', example: 'КБ-4', active: ph > 5, range: 'pH > 4–6' },
    { name: 'Сильноосновный анионит (-N⁺(CH₃)₃)', example: 'АВ-17-8, Dowex 1', active: true, range: 'pH 0–14' },
    { name: 'Слабоосновный анионит (-NH₂ / -NR₂)', example: 'АН-31', active: ph < 7, range: 'pH < 7' },
  ];

  return (
    <div className="lab-card">
      <div className="lab-header">
        <span className="lab-badge">Протолитическая активность смол</span>
        <h4>Какие иониты работают при pH = {ph}?</h4>
      </div>
      <div className="lab-controls">
        <label>
          <span>Установите pH раствора: <strong>{ph}</strong></span>
          <input type="range" min={1} max={13} step={1} value={ph} onChange={(e) => setPh(+e.target.value)} />
        </label>
      </div>
      <div className="resin-grid">
        {resins.map((r) => (
          <div key={r.name} className={`resin-item ${r.active ? 'active' : 'inactive'}`}>
            <div className="resin-status">{r.active ? '✅ Активен' : '⛔ Не работает'}</div>
            <div className="resin-name">{r.name}</div>
            <div className="resin-meta">{r.example} • {r.range}</div>
          </div>
        ))}
      </div>
      <div className="capacity-ladder">
        <span>Емкость ионита:</span>
        <code>ДОЕ (до проскока)</code> &lt; <code>СОЕ (статика)</code> ≤ <code>ПОЕ (полная)</code>
      </div>
    </div>
  );
};

const IonChromatographyLab: React.FC = () => {
  const [mode, setMode] = useState<'two-col' | 'one-col'>('two-col');
  return (
    <div className="lab-card">
      <div className="lab-header">
        <span className="lab-badge">Схема Ионной Хроматографии (Вопр. 23)</span>
        <h4>Как убрать высокий фон элюента перед кондуктометром?</h4>
      </div>
      <div className="lab-toggle-row">
        <button className={mode === 'two-col' ? 'active' : ''} onClick={() => setMode('two-col')}>
          Двухколоночный (с подавителем)
        </button>
        <button className={mode === 'one-col' ? 'active' : ''} onClick={() => setMode('one-col')}>
          Одноколоночный (бесподавительный)
        </button>
      </div>
      {mode === 'two-col' ? (
        <div className="ic-flow">
          <div className="ic-step"><strong>Элюент</strong><span>Na₂CO₃ / NaHCO₃</span></div>
          <span className="arrow">→</span>
          <div className="ic-step"><strong>Колонка 1</strong><span>Разделение Cl⁻, NO₃⁻, SO₄²⁻</span></div>
          <span className="arrow">→</span>
          <div className="ic-step highlight"><strong>Подавитель (H⁺)</strong><span>Na₂CO₃ → H₂CO₃ (фон ≈ 0)<br />NaCl → HCl (пик ↑↑)</span></div>
          <span className="arrow">→</span>
          <div className="ic-step"><strong>Детектор</strong><span>Высокий сигнал / низкий фон</span></div>
        </div>
      ) : (
        <div className="ic-flow">
          <div className="ic-step"><strong>Элюент</strong><span>10⁻⁴–10⁻³ М фталат / бензоат K</span></div>
          <span className="arrow">→</span>
          <div className="ic-step highlight"><strong>1 Колонка</strong><span>Сорбент сверхнизкой ОЕ (0,01–0,1 ммоль/г)</span></div>
          <span className="arrow">→</span>
          <div className="ic-step"><strong>Детектор</strong><span>Разность подвижностей ионов пробы и элюента</span></div>
        </div>
      )}
    </div>
  );
};

const SpeLab: React.FC = () => {
  const [step, setStep] = useState(0);
  const steps = [
    { title: '1. Кондиционирование', desc: 'Пропускаем метанол/ацетонитрил (смачиваем и расправляем цепи C18), затем воду/буфер для равновесия.', color: '#6366f1' },
    { title: '2. Нанесение пробы', desc: 'Пропускаем большой объем воды (напр. 1 л): аналит садится в верхний слой сорбента, основная матрица уходит в сброс.', color: '#0ea5e9' },
    { title: '3. Промывка', desc: 'Слабый растворитель смывает слабоудерживаемые примеси матрицы, не затрагивая целевой аналит.', color: '#f59e0b' },
    { title: '4. Элюирование', desc: '0,5–2 мл сильного растворителя количественно смывают концентрат в пробирку (расход растворителя в 10–50 раз меньше ЖЖЭ!).', color: '#10b981' },
  ];
  return (
    <div className="lab-card">
      <div className="lab-header">
        <span className="lab-badge">4 этапа ТФЭ / SPE</span>
        <h4>Пошаговая работа картриджа ТФЭ</h4>
      </div>
      <div className="spe-tabs">
        {steps.map((s, idx) => (
          <button key={s.title} className={step === idx ? 'active' : ''} onClick={() => setStep(idx)}>
            {s.title}
          </button>
        ))}
      </div>
      <div className="spe-detail" style={{ borderLeftColor: steps[step].color }}>
        <strong>{steps[step].title}</strong>
        <p>{steps[step].desc}</p>
      </div>
    </div>
  );
};

const TargetBullseyeLab: React.FC = () => {
  const [highPrec, setHighPrec] = useState(true);
  const [highTrue, setHighTrue] = useState(true);

  const shots = highPrec
    ? highTrue
      ? [[100, 95], [104, 102], [96, 103], [102, 97], [98, 100]]
      : [[142, 58], [146, 62], [138, 63], [144, 56], [140, 60]]
    : highTrue
      ? [[70, 80], [125, 115], [85, 130], [118, 72], [102, 105]]
      : [[135, 45], [160, 85], [115, 70], [145, 95], [125, 50]];

  const verdict =
    highPrec && highTrue
      ? 'Высокая ТОЧНОСТЬ (малая s и малое смещение θ)'
      : highPrec && !highTrue
        ? 'Высокая прецизионность, но низкая правильность (есть систематическая погрешность θ!)'
        : !highPrec && highTrue
          ? 'Низкая прецизионность (большая случайная s), хотя среднее близко к центру'
          : 'Ни правильности, ни прецизионности — плохая методика';

  return (
    <div className="lab-card">
      <div className="lab-header">
        <span className="lab-badge">ГОСТ Р ИСО 5725 (Мишень)</span>
        <h4>Прецизионность vs Правильность vs Точность</h4>
      </div>
      <div className="target-layout">
        <svg viewBox="0 0 200 200" className="target-svg">
          <circle cx="100" cy="100" r="85" fill="none" stroke="currentColor" opacity="0.2" strokeWidth="2" />
          <circle cx="100" cy="100" r="55" fill="none" stroke="currentColor" opacity="0.25" strokeWidth="2" />
          <circle cx="100" cy="100" r="25" fill="none" stroke="#ef4444" opacity="0.5" strokeWidth="2" />
          <circle cx="100" cy="100" r="4" fill="#ef4444" />
          {shots.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="5" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
          ))}
        </svg>
        <div className="target-controls">
          <button className={highPrec ? 'active' : ''} onClick={() => setHighPrec(!highPrec)}>
            Прецизионность (малое СКО s): {highPrec ? 'ВЫСОКАЯ' : 'НИЗКАЯ'}
          </button>
          <button className={highTrue ? 'active' : ''} onClick={() => setHighTrue(!highTrue)}>
            Правильность (малое смещение θ): {highTrue ? 'ВЫСОКАЯ' : 'НИЗКАЯ'}
          </button>
          <div className="target-verdict">{verdict}</div>
        </div>
      </div>
    </div>
  );
};

const LodCalibrationLab: React.FC = () => {
  const [slope, setSlope] = useState(1.2); // S = b
  const [s0, setS0] = useState(0.4);
  const lod = (3 * s0) / slope;
  const loq = (10 * s0) / slope;

  const y1 = 135;
  const y2 = Math.max(20, 135 - slope * 65);

  return (
    <div className="lab-card">
      <div className="lab-header">
        <span className="lab-badge">Градуировка и критерий 3s (Вопр. 11)</span>
        <h4>Чувствительность S = b и Предел обнаружения LOD = 3s₀ / S</h4>
      </div>
      <div className="lab-controls">
        <label>
          <span>Чувствительность S = tg α: <strong>{slope.toFixed(1)}</strong></span>
          <input type="range" min={0.4} max={2.2} step={0.1} value={slope} onChange={(e) => setSlope(+e.target.value)} />
        </label>
        <label>
          <span>Шум холостой пробы s₀: <strong>{s0.toFixed(2)}</strong></span>
          <input type="range" min={0.1} max={1.2} step={0.05} value={s0} onChange={(e) => setS0(+e.target.value)} />
        </label>
      </div>
      <div className="lod-row">
        <svg viewBox="0 0 260 160" className="lab-svg small">
          <line x1="30" y1="15" x2="30" y2="140" stroke="currentColor" opacity="0.3" />
          <line x1="30" y1="140" x2="245" y2="140" stroke="currentColor" opacity="0.3" />
          <line x1="30" y1={y1} x2="230" y2={y2} stroke="#3b82f6" strokeWidth="2.5" />
          <line x1="30" y1={y1 - 3 * s0 * 22} x2="245" y2={y1 - 3 * s0 * 22} stroke="#f59e0b" strokeDasharray="4 4" />
          <text x="34" y={y1 - 3 * s0 * 22 - 4} fontSize="9" fill="#f59e0b">Y₀ + 3s₀ (LOD)</text>
          <text x="200" y="153" fontSize="10" fill="currentColor" opacity="0.7">Концентрация C</text>
          <text x="6" y="25" fontSize="10" fill="currentColor" opacity="0.7">Y</text>
        </svg>
        <div className="lod-stats">
          <div>LOD (C_min = 3s₀/S): <strong>{lod.toFixed(2)}</strong> ед.</div>
          <div>LOQ (C_lim = 10s₀/S): <strong>{loq.toFixed(2)}</strong> ед.</div>
          <p>Чтобы <strong>снизить</strong> предел обнаружения, нужно либо <strong>повысить</strong> наклон градуировки S, либо <strong>очистить</strong> холостую пробу (снизить s₀).</p>
        </div>
      </div>
    </div>
  );
};

const MetrologyDecisionLab: React.FC = () => {
  const [inGovSphere, setInGovSphere] = useState(true);
  return (
    <div className="lab-card">
      <div className="lab-header">
        <span className="lab-badge">Быстрый выбор процедуры (Вопр. 6–7)</span>
        <h4>Поверка или Калибровка?</h4>
      </div>
      <div className="lab-toggle-row">
        <button className={inGovSphere ? 'active' : ''} onClick={() => setInGovSphere(true)}>
          Сфера госрегулирования (экология, медицина, торговля)
        </button>
        <button className={!inGovSphere ? 'active' : ''} onClick={() => setInGovSphere(false)}>
          Вне госрегулирования (научные исследования)
        </button>
      </div>
      <div className="spe-detail" style={{ borderLeftColor: inGovSphere ? '#ef4444' : '#10b981' }}>
        {inGovSphere ? (
          <>
            <strong>Обязательна ПОВЕРКА (и только СИ утвержденного типа!)</strong>
            <p>Выполняют аккредитованные ЦСМ/юрлица → запись в реестре <strong>ФГИС «Аршин»</strong> (или извещение о непригодности).</p>
          </>
        ) : (
          <>
            <strong>Добровольная КАЛИБРОВКА</strong>
            <p>Определяют действительные значения МХ (таблицу поправок к показаниям прибора или реальный объем мерной колбы).</p>
          </>
        )}
      </div>
    </div>
  );
};
