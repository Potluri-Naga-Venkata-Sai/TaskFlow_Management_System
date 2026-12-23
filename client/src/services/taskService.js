import api from './api';

export async function fetchTasks(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const { data } = await api.get('/tasks', { params: cleanParams });
  return data;
}

export async function fetchTaskById(id) {
  const { data } = await api.get(`/tasks/${id}`);
  return data.data;
}

export async function createTask(payload) {
  const { data } = await api.post('/tasks', payload);
  return data;
}

export async function updateTask(id, payload) {
  const { data } = await api.put(`/tasks/${id}`, payload);
  return data;
}

export async function deleteTask(id) {
  const { data } = await api.delete(`/tasks/${id}`);
  return data;
}

export async function fetchTaskStats() {
  const { data } = await api.get('/tasks/stats');
  return data.data;
}

export async function fetchHealthStatus() {
  const { data } = await api.get('/health');
  return data;
}
