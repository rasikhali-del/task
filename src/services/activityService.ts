import api from './api';

export const activityService = {
  async getActivitiesByTask(taskId: string) {
    const res = await api.get(`/activities/task/${taskId}`);
    return res.data;
  },

  async getActivitiesByProject(projectId: string) {
    const res = await api.get(`/activities/project/${projectId}`);
    return res.data;
  },
};
