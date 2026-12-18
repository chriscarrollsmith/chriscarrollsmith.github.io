import { useState } from 'react';

interface PipelineStage {
  id: string;
  step: string;
  label: string;
  summary: string;
  codeTitle: string;
  code: string;
  caption: string;
}

const STAGES: PipelineStage[] = [
  {
    id: 'workbook',
    step: '01',
    label: 'Excel Workbook',
    summary:
      'Ministries of finance rely on sprawling, multi-sheet macro-fiscal workbooks whose logic is locked inside nested cell formulas.',
    codeTitle: 'LIC_DSF_Model.xlsx · Sheet "Macro" · Cell F42',
    code: `=IF(F$41="","",
  (Debt!E42 * (1 + Macro!F18) + PrimaryDeficit!F42)
  / (Macro!F12 * (1 + Macro!F14)))`,
    caption: 'Opaque coordinates, implicit sheet references, and fragile manual copy-downs.',
  },
  {
    id: 'graph',
    step: '02',
    label: 'Dependency Graph IR',
    summary:
      'excel-grapher parses formulas into an AST, evaluates the full Excel runtime in Python, and resolves every cross-sheet dependency into a topological DAG.',
    codeTitle: 'excel-grapher · Resolved Cell DAG',
    code: `Macro!F42 (debt_to_gdp_2027)
 ├── Debt!E42            → prior_external_debt
 ├── Macro!F18           → effective_interest_rate
 ├── PrimaryDeficit!F42  → primary_balance_deficit
 ├── Macro!F12           → nominal_gdp_prior
 └── Macro!F14           → real_gdp_growth_rate`,
    caption: 'Every cell reference verified against the native Excel emulator for numerical parity.',
  },
  {
    id: 'python',
    step: '03',
    label: 'Readable Python Library',
    summary:
      'Instead of emitting unreadable machine code, the transpiler synthesizes clean, modular, human-auditable Python functions.',
    codeTitle: 'sovtech_dsf/macro.py · Generated Module',
    code: `def debt_to_gdp_ratio(
    prior_debt: float,
    interest_rate: float,
    primary_deficit: float,
    nominal_gdp: float,
) -> float:
    """Projected public debt-to-GDP ratio under baseline assumptions."""
    numerator = prior_debt * (1.0 + interest_rate) + primary_deficit
    return numerator / nominal_gdp`,
    caption: 'Version-controlled, testable, and interpretable by both economists and engineers.',
  },
  {
    id: 'sovtech',
    step: '04',
    label: 'SovTech Platform',
    summary:
      'The transpiled library powers SovTech—giving finance ministries reproducible scenario analysis, stress testing, and transparent debt sustainability workflows.',
    codeTitle: 'SovTech · Debt Sustainability Run',
    code: `Scenario         PV Debt / GDP   Risk Rating   Parity Δ
───────────────────────────────────────────────────────
Baseline 2027          48.2%       Moderate      0.000%
FX Shock (+20%)        57.9%       High          0.000%
Export Shock           54.1%       Moderate      0.000%`,
    caption: 'Exact parity with institutional Excel templates, unlocked for modern web & API workflows.',
  },
];

const SovTechPipeline: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(STAGES[0].id);
  const activeStage = STAGES.find((stage) => stage.id === activeId) ?? STAGES[0];

  return (
    <div className="home-pipeline" aria-label="excel-grapher to SovTech architecture pipeline">
      <div className="home-pipeline-tabs" role="tablist" aria-label="Pipeline stages">
        {STAGES.map((stage) => {
          const isActive = stage.id === activeStage.id;
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`pipeline-panel-${stage.id}`}
              id={`pipeline-tab-${stage.id}`}
              className={`home-pipeline-tab ${isActive ? 'is-active' : ''}`}
              onClick={() => setActiveId(stage.id)}
            >
              <span className="home-pipeline-step">{stage.step}</span>
              <span className="home-pipeline-label">{stage.label}</span>
            </button>
          );
        })}
      </div>

      <div
        className="home-pipeline-panel"
        role="tabpanel"
        id={`pipeline-panel-${activeStage.id}`}
        aria-labelledby={`pipeline-tab-${activeStage.id}`}
      >
        <div className="home-pipeline-copy">
          <p className="home-pipeline-stage-kicker">
            Stage {activeStage.step} of 04 — {activeStage.label}
          </p>
          <p className="home-pipeline-summary">{activeStage.summary}</p>
          <p className="home-pipeline-caption">{activeStage.caption}</p>
        </div>

        <div className="home-code-frame">
          <div className="home-code-header">
            <span className="home-code-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="home-code-title">{activeStage.codeTitle}</span>
          </div>
          <pre className="home-code-body">
            <code>{activeStage.code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};

export default SovTechPipeline;
