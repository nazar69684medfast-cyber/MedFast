import { api } from './client';

export const listSpecializations = () => api.get('/specializations');

export const listServices = () => api.get('/services');

export const listLabTests = () => api.get('/lab-tests');

export const listCountries = (params) => api.get('/countries', { params });
