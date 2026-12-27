import { statusTone, prettify } from '../lib/ui';

// A status pill. Pass `tone` directly, or `status` to auto-map a backend value.
export default function Badge({ tone, status, children, dot = true }) {
  const t = tone || statusTone(status);
  return (
    <span className={`badge badge--${t}${dot ? ' badge--dot' : ''}`}>
      {children || prettify(status)}
    </span>
  );
}
