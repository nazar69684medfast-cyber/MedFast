import { useMemo, useState, useRef, useEffect } from 'react';
import { useAuth } from '../../auth/AuthContext';
import { ROLES } from '../../lib/roles';
import { useChats, useMessages, useSendMessage, useCreateChat } from '../../hooks/useChat';
import { useDoctors } from '../../hooks/useDoctors';
import { usePatients } from '../../hooks/usePatients';
import { useNotifications, useMarkNotificationRead } from '../../hooks/useNotifications';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';
import EmptyState from '../../components/EmptyState';
import { initials } from '../../lib/ui';

function fullName(first, last, fallback) {
  const name = [first, last].filter(Boolean).join(' ').trim();
  return name || fallback;
}

function nameInitials(name) {
  return initials(...String(name).split(/\s+/));
}

function timeLabel(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
}

export default function MessagesPage() {
  const { user } = useAuth();
  const isPatient = user.role === ROLES.PATIENT;

  const chats = useChats();
  const doctors = useDoctors(); // patient: start a chat + resolve doctor names
  const patients = usePatients(!isPatient); // doctor only: resolve patient names

  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState('');
  const [newDoctor, setNewDoctor] = useState('');

  // Opening Messages clears the "new message" notifications (and the nav badge).
  const { data: notif } = useNotifications(true);
  const markRead = useMarkNotificationRead();
  useEffect(() => {
    ((notif && notif.content) || [])
      .filter((n) => n.type === 'NEW_MESSAGE' && n.status === 'UNREAD')
      .forEach((n) => markRead.mutate(n.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notif]);

  const createM = useCreateChat();
  const messages = useMessages(selectedId);
  const sendM = useSendMessage(selectedId);

  // user id -> display name, for resolving the other participant.
  const doctorNameByUserId = useMemo(() => {
    const map = new Map();
    (doctors.data || []).forEach((d) => {
      if (d.userId != null) map.set(d.userId, fullName(d.firstName, d.lastName, `Doctor #${d.id}`));
    });
    return map;
  }, [doctors.data]);

  const patientNameByUserId = useMemo(() => {
    const map = new Map();
    (patients.data || []).forEach((p) => {
      if (p.userId != null) map.set(p.userId, fullName(p.firstName, p.lastName, `Patient #${p.id}`));
    });
    return map;
  }, [patients.data]);

  const counterpartName = (chat) => {
    if (!chat) return '';
    return isPatient
      ? doctorNameByUserId.get(chat.doctorId) || `Doctor #${chat.doctorId}`
      : patientNameByUserId.get(chat.patientId) || `Patient #${chat.patientId}`;
  };

  const chatList = chats.data || [];
  const selectedChat = chatList.find((c) => c.id === selectedId) || null;

  // Doctors the patient has not opened a chat with yet.
  const availableDoctors = useMemo(() => {
    if (!isPatient) return [];
    const taken = new Set(chatList.map((c) => c.doctorId));
    return (doctors.data || []).filter((d) => d.userId != null && !taken.has(d.userId));
  }, [isPatient, chatList, doctors.data]);

  const startChat = (e) => {
    e.preventDefault();
    if (!newDoctor) return;
    createM.mutate(Number(newDoctor), {
      onSuccess: (chat) => {
        setNewDoctor('');
        if (chat && chat.id) setSelectedId(chat.id);
      },
    });
  };

  const submit = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !selectedId) return;
    sendM.mutate(text, { onSuccess: () => setDraft('') });
  };

  // Keep the latest message in view.
  const scrollRef = useRef(null);
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages.data, selectedId]);

  if (chats.isLoading) return <LoadingSpinner label="Loading chats..." />;

  const items = messages.data || [];

  return (
    <section>
      <div className="page-head">
        <h2>Messages</h2>
        <p>{isPatient ? 'Chat with your doctors.' : 'Chat with your patients.'}</p>
      </div>

      {chats.isError && <ErrorBanner error={chats.error} />}

      {isPatient && (
        <form className="chat-start" onSubmit={startChat}>
          <select
            className="chat-start__select"
            value={newDoctor}
            onChange={(e) => setNewDoctor(e.target.value)}
          >
            <option value="">Start a chat with…</option>
            {availableDoctors.map((d) => (
              <option key={d.id} value={d.userId}>
                {fullName(d.firstName, d.lastName, `Doctor #${d.id}`)}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="btn btn--primary btn--sm"
            disabled={!newDoctor || createM.isPending}
          >
            {createM.isPending ? 'Starting…' : 'Start chat'}
          </button>
        </form>
      )}
      {createM.isError && <ErrorBanner error={createM.error} />}

      <div className="chat">
        <aside className="chat__list">
          {chatList.length === 0 ? (
            <div className="chat__empty">
              <EmptyState message="No conversations yet." />
            </div>
          ) : (
            chatList.map((c) => {
              const name = counterpartName(c);
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`chat__item${c.id === selectedId ? ' chat__item--active' : ''}`}
                  onClick={() => setSelectedId(c.id)}
                >
                  <span className="chat__avatar" aria-hidden="true">
                    {nameInitials(name)}
                  </span>
                  <span className="chat__name">{name}</span>
                </button>
              );
            })
          )}
        </aside>

        <div className="chat__main">
          {!selectedChat ? (
            <div className="chat__placeholder">Select a conversation to start messaging.</div>
          ) : (
            <>
              <header className="chat__header">{counterpartName(selectedChat)}</header>
              <div className="chat__messages" ref={scrollRef}>
                {messages.isLoading && <LoadingSpinner label="Loading messages..." />}
                {messages.isError && <ErrorBanner error={messages.error} />}
                {!messages.isLoading && items.length === 0 && (
                  <p className="chat__hint">No messages yet. Say hello.</p>
                )}
                {items.map((m) => {
                  const mine = m.senderId === user.id;
                  return (
                    <div key={m.id} className={`msg${mine ? ' msg--mine' : ''}`}>
                      <div className="msg__bubble">{m.content}</div>
                      <div className="msg__time">{timeLabel(m.createdAt)}</div>
                    </div>
                  );
                })}
              </div>
              <form className="chat__composer" onSubmit={submit}>
                <input
                  className="chat__input"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Type a message…"
                  maxLength={2000}
                />
                <button
                  type="submit"
                  className="btn btn--primary btn--sm"
                  disabled={!draft.trim() || sendM.isPending}
                >
                  Send
                </button>
              </form>
              {sendM.isError && <ErrorBanner error={sendM.error} />}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
