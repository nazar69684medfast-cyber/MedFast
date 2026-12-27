import { IconInbox } from './icons';

export default function EmptyState({ message = 'Nothing here yet.' }) {
  return (
    <div className="state state--empty">
      <span className="state__icon" aria-hidden="true">
        <IconInbox />
      </span>
      {message}
    </div>
  );
}
