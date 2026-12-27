import { useEffect, useRef, useState } from 'react';
import { sendChatMessage } from '../api/chatbot';
import { useAuth } from '../auth/AuthContext';
import { useSaveVisitSummary } from '../hooks/useVisitSummaries';
import { ROLES } from '../lib/roles';
import VisitSummaryCard from './VisitSummaryCard';

// Floating AI assistant. Talks to the backend /chatbot/message endpoint.

function SparkIcon(props) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true" {...props}>
      <path
        d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z"
        fill="currentColor"
      />
      <path d="M18.5 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z" fill="currentColor" opacity="0.7" />
    </svg>
  );
}

const GREETING =
  "Hi! I'm the MedFast assistant. I can help you describe symptoms, summarize a visit, and find your way around the app. How can I help?";

const SUGGESTIONS = [
  'I have a headache',
  'Summarize my visit',
  'How do I book an appointment?',
];

const START = [{ role: 'assistant', text: GREETING }];

// What the assistant message said, including the steps and result shown as cards,
// so that follow-up questions about them make sense.
function toContent({ text, workflow, assessment }) {
  if (workflow) {
    return [text, workflow.title, ...workflow.steps, workflow.note].filter(Boolean).join('\n');
  }
  if (assessment && assessment.complete) {
    const { riskLevel, recommendation } = assessment.summary;
    return `${text}\n(Shown to the user: risk level ${riskLevel}. ${recommendation})`;
  }
  return text;
}

// Build the payload the backend expects: a list of { role, content },
// starting from the first user turn (the model expects a user message first).
function toHistory(messages) {
  const firstUser = messages.findIndex((m) => m.role === 'user');
  const start = firstUser === -1 ? messages.length : firstUser;
  return messages.slice(start).map((m) => ({ role: m.role, content: toContent(m) }));
}

function WorkflowSteps({ workflow }) {
  return (
    <div className="assistant-steps">
      <strong>{workflow.title}</strong>
      <ol>
        {workflow.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      {workflow.note && <p className="muted">{workflow.note}</p>}
    </div>
  );
}

export default function AssistantWidget() {
  const { user } = useAuth();
  const save = useSaveVisitSummary();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState(START);
  const [savedReport, setSavedReport] = useState(null);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const list = scrollRef.current;
    if (!list) return;
    // Show the end of the chat, but keep the start of a long reply in view.
    const last = list.lastElementChild;
    list.scrollTop = Math.min(list.scrollHeight, last.offsetTop - list.offsetTop - 16);
  }, [messages, open, busy]);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open]);

  // Only the latest summary is shown in full, because each one replaces the previous.
  const latestSummary = messages.reduce((last, m, i) => (m.assessment ? i : last), -1);

  const startOver = () => {
    setMessages(START);
    setSavedReport(null);
    save.reset();
  };

  const saveSummary = (report) =>
    save.mutate(report, { onSuccess: () => setSavedReport(JSON.stringify(report)) });

  const renderSummary = ({ complete, missing, summary, report }) => {
    if (!complete && summary.mainSymptoms.length === 0) return null;
    const saved = savedReport === JSON.stringify(report);
    // A main symptom is needed for a useful record.
    const canSave = user.role === ROLES.PATIENT && complete && summary.mainSymptoms.length > 0;
    return (
      <>
        <VisitSummaryCard
          summary={summary}
          missing={missing}
          actions={
            canSave && (
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => saveSummary(report)}
                disabled={saved || save.isPending}
              >
                {saved ? 'Saved to Records' : save.isPending ? 'Saving…' : 'Save to Records'}
              </button>
            )
          }
        />
        {save.isError && <p className="assistant-error">{save.error.message}</p>}
      </>
    );
  };

  const send = async (raw) => {
    const text = (raw ?? input).trim();
    if (!text || busy) return;
    const next = [...messages, { role: 'user', text }];
    setMessages(next);
    setInput('');
    setBusy(true);
    try {
      const res = await sendChatMessage(toHistory(next));
      const reply = (res && res.reply) || 'Sorry, I could not respond. Please try again.';
      setMessages((m) => [
        ...m,
        { role: 'assistant', text: reply, assessment: res && res.assessment, workflow: res && res.workflow },
      ]);
    } catch (err) {
      const msg = (err && err.message) || 'Something went wrong. Please try again.';
      setMessages((m) => [...m, { role: 'assistant', text: msg }]);
    } finally {
      setBusy(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          className="assistant-fab"
          onClick={() => setOpen(true)}
          aria-label="Open assistant"
        >
          <SparkIcon />
        </button>
      )}

      {open && (
        <section className="assistant-panel" role="dialog" aria-label="MedFast assistant">
          <header className="assistant-panel__head">
            <div className="assistant-panel__brand">
              <span className="assistant-panel__logo" aria-hidden="true">
                <SparkIcon width="18" height="18" />
              </span>
              <div>
                <div className="assistant-panel__title">MedFast Assistant</div>
                <div className="assistant-panel__status">AI assistant</div>
              </div>
            </div>
            <div className="assistant-panel__actions">
              {messages.length > 1 && (
                <button type="button" className="assistant-reset" onClick={startOver} disabled={busy}>
                  New chat
                </button>
              )}
              <button
                type="button"
                className="assistant-close"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
              >
                &times;
              </button>
            </div>
          </header>

          <div className="assistant-msgs" ref={scrollRef}>
            {messages.map((m, i) => (
              <div key={i} className={`assistant-msg assistant-msg--${m.role}`}>
                <div className="assistant-bubble">
                  {m.text}
                  {m.workflow && <WorkflowSteps workflow={m.workflow} />}
                </div>
                {i === latestSummary && renderSummary(m.assessment)}
              </div>
            ))}
            {busy && (
              <div className="assistant-msg assistant-msg--assistant">
                <div className="assistant-bubble assistant-bubble--typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
          </div>

          {messages.length <= 1 && (
            <div className="assistant-suggest">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="assistant-chip" onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}

          <div className="assistant-composer">
            <input
              ref={inputRef}
              className="assistant-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              placeholder={'Type a message\u2026'}
              aria-label="Message the assistant"
            />
            <button
              type="button"
              className="assistant-send"
              onClick={() => send()}
              disabled={busy || !input.trim()}
              aria-label="Send"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
                <path
                  d="M4 12l15-7-4 7 4 7-15-7z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  fill="currentColor"
                />
              </svg>
            </button>
          </div>
        </section>
      )}
    </>
  );
}
