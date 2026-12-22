import api from './api';

// 🎬 Feed paginé (cursor)
export const getVideos = async ({ limit = 5, cursor = null } = {}) => {
  const params = { limit };
  if (cursor) params.cursor = cursor;
  const { data } = await api.get('/videos', { params });
  return data; // { videos, pagination: { nextCursor, hasMore, limit } }
};

// ❤️ Toggle like
export const toggleLike = async (videoId) => {
  const { data } = await api.post(`/videos/${videoId}/like`);
  return data; // { success, liked, likesCount }
};

// 💬 Commentaires
export const getComments = async (videoId) => {
  const { data } = await api.get(`/videos/${videoId}/comments`);
  return data; // { comments }
};

export const createComment = async (videoId, text) => {
  const { data } = await api.post(`/videos/${videoId}/comments`, { text });
  return data; // comment
};

// 📤 Upload vidéo
export const uploadVideo = async (file, title) => {
  const formData = new FormData();
  formData.append('video', file);
  formData.append('title', title);
  const { data } = await api.post('/videos', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data; // video créée
};