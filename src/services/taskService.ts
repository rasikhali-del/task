import api from './api';

export const taskService = {
  async getTasksByProject(projectId: string) {
    const res = await api.get(`/tasks/project/${projectId}`);
    return res.data;
  },

  async getMyTasks() {
    const res = await api.get('/tasks/my');
    return res.data;
  },

  async getTask(id: string) {
    const res = await api.get(`/tasks/${id}`);
    return res.data;
  },

  async createTask(data: {
    title: string;
    description?: string;
    status?: string;
    priority?: string;
    dueDate?: string;
    project: string;
    assignee?: string;
  }) {
    const res = await api.post('/tasks', data);
    return res.data;
  },

  async updateTask(id: string, data: {
    title?: string;
    description?: string;
    status?: string;
    priority?: string;
    dueDate?: string;
    assignee?: string;
  }) {
    const res = await api.put(`/tasks/${id}`, data);
    return res.data;
  },

  async updateTaskStatus(id: string, status: string) {
    const res = await api.patch(`/tasks/${id}/status`, { status });
    return res.data;
  },

  async deleteTask(id: string) {
    const res = await api.delete(`/tasks/${id}`);
    return res.data;
  },
};
