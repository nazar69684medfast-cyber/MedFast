import { api } from './client';

export const getPatients = () => api.get('/patients');
