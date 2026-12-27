import { useEffect, useRef, useState } from 'react';
import { useNotifications, useMarkNotificationRead } from '../hooks/useNotifications';
import { IconBell } from './icons';
import { prettify } from '../lib/ui';

function formatWhen(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { data } = useNotifications(true);
  const markRead = useMarkNotificationRead();

  const items = (data && data.content) || [];
  const unread = items.filter((n) => n.status === 'UNREAD').length;

  // Close the panel when clicking outside it.
  useEffect(() => {
    function onClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <div className="bell" ref={ref}>
      <button
        type="button"
        className="bell__btn"
        aria-label="Notifications"
        onClick={() => setOpen((o) => !o)}
      >
        <IconBell aria-hidden="true" style={{ width: 20, height: 20 }} />
        {unread > 0 && <span className="bell__count">{unread}</span>}
      </button>

      {open && (
        <div className="bell__panel">
          <div className="bell__head">Notifications</div>
          {items.length === 0 ? (
            <div className="bell__empty">You have no notifications.</div>
          ) : (
            <ul className="bell__list">
              {items.map((n) => (
                <li
                  key={n.id}
                  className={`bell__item${n.status === 'UNREAD' ? ' bell__item--unread' : ''}`}
                >
                  <div className="bell__item-main">
                    <span className="bell__item-title">{prettify(n.type)}</span>
                    <span className="bell__item-when">{formatWhen(n.createdAt)}</span>
                  </div>
                  {n.status === 'UNREAD' && (
                    <button
                      type="button"
                      className="btn btn--link"
                      disabled={markRead.isPending}
                      onClick={() => markRead.mutate(n.id)}
                    >
                      Mark read
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
