import api from './api';

export const projectService = {
  async getProjects() {
    const res = await api.get('/projects');
    return res.data;
  },

  async getProject(id: string) {
    const res = await api.get(`/projects/${id}`);
    return res.data;
  },

  async createProject(data: { name: string; description: string }) {
    const res = await api.post('/projects', data);
    return res.data;
  },

  async updateProject(id: string, data: { name?: string; description?: string }) {
    const res = await api.put(`/projects/${id}`, data);
    return res.data;
  },

  async deleteProject(id: string) {
    const res = await api.delete(`/projects/${id}`);
    return res.data;
  },

  async inviteUser(projectId: string, userId: string) {
    const res = await api.post(`/projects/${projectId}/invite`, { userId });
    return res.data;
  },

  async removeMember(projectId: string, userId: string) {
    const res = await api.delete(`/projects/${projectId}/members/${userId}`);
    return res.data;
  },
};
