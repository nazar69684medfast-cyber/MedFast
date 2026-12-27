import { useState } from 'react';

// A structured visit summary. Used in the assistant chat and on the Records page.

const RISK = {
  LOW: { label: 'Low risk', badge: 'ok' },
  MEDIUM: { label: 'Medium risk', badge: 'warn' },
  URGENT: { label: 'Urgent', badge: 'error' },
};

const MISSING = {
  MAIN_SYMPTOM: 'main symptom',
  DURATION: 'duration',
  SEVERITY: 'severity',
  ASSOCIATED_SYMPTOMS: 'other symptoms',
};

function toRows(summary) {
  return [
    ['Main symptoms', (summary.mainSymptoms || []).join(', ')],
    ['Duration', summary.duration],
    ['Severity', summary.severity],
    ['Other symptoms', (summary.associatedSymptoms || []).join(', ')],
    ['Timeline', summary.timeline],
    ['Context', (summary.context || []).join(', ')],
  ].filter(([, value]) => value);
}

// Plain text, so the patient can paste it into a message to their doctor.
function toText(summary) {
  const lines = toRows(summary).map(([label, value]) => `${label}: ${value}`);
  lines.push(`Risk level: ${RISK[summary.riskLevel].label} (${summary.riskReasons.join('; ')})`);
  return ['Visit summary', ...lines].join('\n');
}

export default function VisitSummaryCard({ summary, missing = [], actions }) {
  const [copied, setCopied] = useState(false);
  const risk = RISK[summary.riskLevel];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(toText(summary));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className={`visit-summary${risk ? ` visit-summary--${risk.badge}` : ''}`}>
      <header className="visit-summary__head">
        <strong>{risk ? 'Visit summary' : 'Collected so far'}</strong>
        {risk && <span className={`badge badge--${risk.badge}`}>{risk.label}</span>}
      </header>

      {summary.createdAt && (
        <p className="visit-summary__date">{new Date(summary.createdAt).toLocaleDateString()}</p>
      )}

      {risk && (
        <div className="visit-summary__advice">
          <p>{summary.recommendation}</p>
          <p className="muted">Why: {summary.riskReasons.join('; ')}.</p>
        </div>
      )}

      <dl className="visit-summary__rows">
        {toRows(summary).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {!risk && missing.length > 0 && (
        <p className="visit-summary__missing">
          Still needed: {missing.map((slot) => MISSING[slot]).join(', ')}
        </p>
      )}

      {risk && (
        <footer className="visit-summary__foot">
          <div className="visit-summary__actions">
            {actions}
            <button type="button" className="btn btn--ghost btn--sm" onClick={copy}>
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <p className="muted">General guidance based on fixed rules, not a diagnosis.</p>
        </footer>
      )}
    </article>
  );
}
