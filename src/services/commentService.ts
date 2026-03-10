import api from './api';

export const commentService = {
  async getCommentsByTask(taskId: string) {
    const res = await api.get(`/comments/task/${taskId}`);
    return res.data;
  },

  async addComment(data: { text: string; taskId: string; mentions?: string[] }) {
    const res = await api.post('/comments', data);
    return res.data;
  },

  async deleteComment(id: string) {
    const res = await api.delete(`/comments/${id}`);
    return res.data;
  },
};
