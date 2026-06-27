import api from './axiosInstance';

export const login = (username: string, password: string) =>
  api.post('/auth/login', { username, password });

export const register = (username: string, password: string, role: string) =>
  api.post('/auth/register', { username, password, role });
