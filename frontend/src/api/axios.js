import axios from 'axios';

const API = axios.create({
  baseURL: 'https://resume-2-fitbit-backend.onrender.com/api'
});

// Add auth token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const updateProfile = (data) => API.put('/auth/profile', data);

// Post APIs
export const createPost = (data) => API.post('/posts', data);
export const getPosts = (page = 1, hashtag = '') => 
  API.get(`/posts?page=${page}${hashtag ? `&hashtag=${hashtag}` : ''}`);
export const getUserPosts = (userId) => API.get(`/posts/user/${userId}`);
export const getSavedPosts = () => API.get('/posts/saved');
export const likePost = (postId) => API.put(`/posts/${postId}/like`);
export const savePost = (postId) => API.put(`/posts/${postId}/save`);
export const getHashtags = () => API.get('/posts/hashtags/all');

// User APIs
export const getTopUsers = () => API.get('/users/top');
export const getUserById = (userId) => API.get(`/users/${userId}`);

export default API;
