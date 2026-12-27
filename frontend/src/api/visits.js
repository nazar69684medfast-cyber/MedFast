import { api } from './client';

// Patient's visits, filtered by type ("UPCOMING" | "PAST"). Returns a Slice.
export const listVisits = ({ type = 'UPCOMING', page = 0, size = 20 }) =>
  api.get('/visits', { params: { type, page, size } });
