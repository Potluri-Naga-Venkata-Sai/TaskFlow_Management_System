import api from './api';

export async function registerUser(payload) {
  const { data } = await api.post('/auth/register', payload);
  return data;
}

export async function loginUser(payload) {
  const { data } = await api.post('/auth/login', payload);
  return data;
}

export async function loginAsGuest() {
  const { data } = await api.post('/auth/guest');
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.data;
}

export async function updateUserProfile(payload) {
  const { data } = await api.put('/auth/profile', payload);
  return data;
}

export async function requestPasswordReset(email) {
  const { data } = await api.post('/auth/forgot-password', { email });
  return data;
}

export async function confirmPasswordReset(payload) {
  const { data } = await api.post('/auth/reset-password', payload);
  return data;
}
