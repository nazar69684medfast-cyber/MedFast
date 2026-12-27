import { api } from './client';

// Admin-only purchase report between two LocalDateTime values.
// `from`/`to` must be ISO local date-times, e.g. "2026-12-01T00:00:00".
export const getPurchaseReport = ({ from, to, page = 0, size = 20 }) =>
  api.get('/purchase', { params: { from, to, page, size } });
